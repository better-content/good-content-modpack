import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import jdk.jfr.consumer.RecordingFile;

class Ticks {
    public static void main(String[] args) throws Exception {
        var samples = new ArrayList<Double>();
        var start = Long.parseLong(args[1]);
        var end = Long.parseLong(args[2]);
        double gc = 0;
        try (var recording = new RecordingFile(Path.of(args[0]))) {
            while (recording.hasMoreEvents()) {
                var event = recording.readEvent();
                long time = event.getStartTime().toEpochMilli();
                if (time < start || time >= end) continue;
                switch (event.getEventType().getName()) {
                    case "minecraft.ServerTickTime" -> samples.add(event.getDuration("averageTickDuration").toNanos()/1e6);
                    case "jdk.GCPhasePause" -> gc += event.getDuration().toNanos()/1e6;
                }
            }
        }
        if (samples.size() < 500) throw new IllegalStateException("incomplete tick telemetry: "+samples.size());
        Collections.sort(samples);
        System.out.printf(java.util.Locale.ROOT,"{\"reports\":%d,\"median_rolling_mspt\":%.4f,\"p95_rolling_mspt\":%.4f,\"gc_ms\":%.3f}%n",
                samples.size(),samples.get(samples.size()/2),samples.get((int)(samples.size()*.95)),gc);
    }
}
