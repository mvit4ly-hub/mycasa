package it.mycasa.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** La voce di Otto: usa quella italiana del telefono. Tutto gira sul filo principale. */
@CapacitorPlugin(name = "Voce")
public class Voce extends Plugin {

    private final Handler main = new Handler(Looper.getMainLooper());
    private final List<Runnable> waiting = new ArrayList<>();
    private TextToSpeech tts;
    private boolean ready;
    private String problem = "";

    private void withVoice(Runnable then) {
        if (ready) {
            then.run();
            return;
        }
        waiting.add(then);
        if (tts != null) return;
        // Il motore può rispondere prima ancora che il costruttore finisca: si passa dalla coda
        tts = new TextToSpeech(getContext().getApplicationContext(), status -> main.post(() -> started(status)));
    }

    private void started(int status) {
        if (tts == null) return;
        problem = "";
        if (status != TextToSpeech.SUCCESS) problem = "motore";
        else if (tts.setLanguage(Locale.ITALY) < TextToSpeech.LANG_AVAILABLE) problem = "lingua";
        else tts.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        ready = problem.isEmpty();
        if (!ready) close(); // la prossima volta riprova: la voce può essere stata installata nel frattempo
        List<Runnable> all = new ArrayList<>(waiting);
        waiting.clear();
        for (Runnable r : all) r.run();
    }

    private void close() {
        if (tts != null) tts.shutdown();
        tts = null;
        ready = false;
    }

    private static void answer(PluginCall call, String why) {
        call.resolve(new JSObject().put("ok", why.isEmpty()).put("why", why));
    }

    @PluginMethod
    public void parla(PluginCall call) {
        String text = call.getString("testo", "");
        float pitch = call.getFloat("tono", 1f), rate = call.getFloat("velocita", 1f);
        boolean asked = Boolean.TRUE.equals(call.getBoolean("forza", false));
        main.post(() -> {
            AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            // Da solo non parla con il telefono in silenzioso o durante una chiamata
            if (am.getMode() != AudioManager.MODE_NORMAL) { answer(call, "chiamata"); return; }
            if (!asked && am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL) { answer(call, "silenzioso"); return; }
            withVoice(() -> {
                if (!ready) { answer(call, problem); return; }
                tts.setPitch(pitch);
                tts.setSpeechRate(rate);
                boolean ok = tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "otto") == TextToSpeech.SUCCESS;
                if (!ok) close();
                answer(call, ok ? "" : "motore");
            });
        });
    }

    @PluginMethod
    public void zitto(PluginCall call) {
        main.post(() -> {
            if (tts != null) tts.stop();
            call.resolve();
        });
    }

    @Override
    protected void handleOnPause() {
        main.post(() -> { if (tts != null) tts.stop(); });
    }

    @Override
    protected void handleOnDestroy() {
        main.post(this::close);
    }
}
