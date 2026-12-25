// Thalassophobia 1.8: base swim speed 3 + 1 = 4 (~8 blocks/s at full horizontal input).
// Transient modifier: saved mobs get it on join, without permanently changing their stats.
var gcPredatorSwim = Java.loadClass('net.minecraftforge.common.ForgeMod').SWIM_SPEED.get()
var gcPredatorModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier')
var gcPredatorAddition = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation').ADDITION
var gcPredatorBoost = new gcPredatorModifier(
    Java.loadClass('java.util.UUID').fromString('8167c5ce-71db-459d-92b3-81c64af87458'),
    'Predator swim speed', 1.0, gcPredatorAddition
)

function gcBoostPredatorSwim(event) {
    var swim = event.getEntity().getAttribute(gcPredatorSwim)
    if (swim && !swim.hasModifier(gcPredatorBoost)) swim.addTransientModifier(gcPredatorBoost)
}

var gcSwimmingPredators = [
    'megalodon', 'mosasaur', 'bull_shark', 'basilosaurus',
    'helicoprion', 'liopleurodon', 'plesiosaur', 'tusoteuthis'
]
gcSwimmingPredators.forEach(function (id) {
    EntityEvents.spawned('thalassophobia:' + id, gcBoostPredatorSwim)
})
