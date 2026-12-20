"""Offline checks of the diagnostic comparators, never a runtime qualification."""
import tempfile
from pathlib import Path
from unittest import TestCase, mock
import zipfile

from aquifer import mask
from load import verify
from persistence import restore_world
from seasons import settle_transition, spring_recovery
from session import STATE, check_snapshot
from succession import identity


class Checks(TestCase):
    def test_mask_reads_actual_voxels_not_stale_palette(self):
        palette=[{'Name':'minecraft:'+name} for name in ['air','water','lava']+['stone']*14]
        data=[0]*342
        data[0]=1 << (11*5)
        data[1]=2
        result=mask({'block_states':dict(palette=palette,data=data)})
        self.assertEqual(result,bytes(11)+b'\x01\x02'+bytes(4083))

    def test_archive_root_and_lineage_separation(self):
        for prefix in ('','world/'):
            with self.subTest(prefix=prefix),tempfile.TemporaryDirectory() as tmp:
                root=Path(tmp);archive=root/'backup.zip'
                with zipfile.ZipFile(archive,'w') as z:
                    z.writestr(prefix+'level.dat',b'level')
                    z.writestr(prefix+'session.lock',b'lock')
                    z.writestr(STATE+'/lineage-v5.tsv',b'separate')
                self.assertTrue(restore_world(archive,root))
                self.assertEqual(list((root/'world').iterdir()),[root/'world/level.dat'])
                with self.assertRaises(RuntimeError):restore_world(archive,root)

    def test_escape_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);archive=root/'backup.zip'
            with zipfile.ZipFile(archive,'w') as z:
                z.writestr('world/level.dat',b'level')
                z.writestr('world/../outside',b'bad')
            with self.assertRaises(RuntimeError):restore_world(archive,root)
            self.assertFalse((root/'outside').exists())

    @mock.patch('session.chunk',return_value={'LastUpdate':6000})
    @mock.patch('session.nbt',return_value={'Data':{'Time':0}})
    def test_rejects_interrupted_autosave(self,level,region):
        with self.assertRaisesRegex(RuntimeError,'inconsistent snapshot'):
            check_snapshot(Path('fixture'),[(-5,-13)])
        level.return_value['Data']['Time']=6000
        self.assertEqual(check_snapshot(Path('fixture'),[(-5,-13)]),6000)

    def test_workshop_recounts_after_entity_restore_and_checks_each_drive(self):
        console=mock.Mock()
        console.proc.poll.return_value=None
        # Blocks are present on the first poll; the first entity query fails.
        console.check.side_effect=[None,RuntimeError('herd not loaded'),None]+[None]*18
        verify(console)
        self.assertEqual(console.send.call_count,2)
        for call in console.send.call_args_list:
            self.assertIn('store result score #herd loadPen if entity @e[type=eanimod:enhanced_cow,',call.args[0])
        conditions=[call.args[0] for call in console.check.call_args_list]
        self.assertEqual(sum('matches 24 unless entity @e[type=minecraft:cow,' in s for s in conditions),2)
        for z in range(451,483,2):
            self.assertTrue(any(f'322 239 {z} create:creative_motor[facing=up]' in s and
                                f'322 240 {z} create:gearbox[axis=z]' in s and
                                f'337 240 {z} Network' in s and f'337 240 {z} {{Speed:16.0f}}' in s
                                for s in conditions))

    @mock.patch('seasons.time.sleep')
    @mock.patch('seasons.ask')
    def test_spring_requires_real_regrowth_on_both_trees_within_budget(self,ask,sleep):
        run=mock.Mock()
        ask.side_effect=['10 64 64 2010 2048 5 0 true true','388 0 27','225 0 16',
                         '110 50 64 1400 2048 3 0 true false','388 0 27','225 512 16',
                         '210 30 64 1000 2048 1 0 true false','388 321 27','225 512 16']
        spring_recovery(run,None,1)
        self.assertEqual(run.record.call_count,3)
        ask.side_effect=['10 65 64 1000 2048 0 0 true false']
        with self.assertRaisesRegex(RuntimeError,'exceeded budget'):spring_recovery(run,None,1)
        ask.side_effect=['10 64 64 2010 2048 5 0 true true','388 0 27','225 0 16',
                         '6011 64 64 2010 2048 5 0 true true']
        with self.assertRaisesRegex(RuntimeError,'stalled'):spring_recovery(run,None,1)

    @mock.patch('seasons.time.sleep')
    @mock.patch('seasons.ask')
    def test_winter_checks_both_stands_while_new_chunks_arrive(self,ask,sleep):
        run=mock.Mock()
        ask.side_effect=['100 64 64 411 2048 1187 41 true true','388 248 27','225 1505 16',
                         '2100 64 64 530 2048 770 87 true true','388 0 27','225 410 16',
                         '2600 64 64 530 2048 658 103 true false','388 0 27','225 0 16']
        settle_transition(run,None,0,'EARLY_WINTER')
        self.assertEqual(run.record.call_count,3)
        ask.side_effect=['100 0 64 1 2048 0 1 true false','388 21 27','225 0 16',
                         '2501 0 64 1 2048 0 1 true false']
        with self.assertRaisesRegex(RuntimeError,'queues stalled'):
            settle_transition(run,None,0,'EARLY_WINTER')

    @mock.patch('seasons.time.sleep')
    @mock.patch('seasons.ask')
    def test_pending_holder_does_not_replace_spawn_foliage_check(self,ask,sleep):
        for leaves in [0,1791]:
            with self.subTest(leaves=leaves):
                run=mock.Mock()
                ask.side_effect=['100 0 64 1000 2048 0 1 false false',
                                 '200 0 64 17 2048 0 1 false false',
                                 '300 0 64 1 2048 0 1 false false',f'169 {leaves} 6']
                if not leaves:
                    with self.assertRaisesRegex(RuntimeError,'no spring canopy'):
                        settle_transition(run,None,0,'LATE_SPRING')
                else:
                    settle_transition(run,None,0,'LATE_SPRING')
                    run.record.assert_called_with('spawn-canopy',wood=169,leaves=leaves,ground=6)

    def test_generation_and_total_both_checked(self):
        with tempfile.TemporaryDirectory() as tmp:
            state=Path(tmp);path=state/'lineage-v5.tsv'
            for total in (1,2):
                path.write_text(f'BC_PRESTIGE_LINEAGE_V5\nlineage\tfixture\ntotal_prestiges\t{total}\ngeneration\t2\n')
                if total==1:
                    with self.assertRaises(RuntimeError):identity(state,2)
                else:self.assertEqual(identity(state,2),'fixture')
