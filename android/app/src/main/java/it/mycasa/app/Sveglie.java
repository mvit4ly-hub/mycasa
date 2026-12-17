package it.mycasa.app;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;

@CapacitorPlugin(name = "Sveglie")
public class Sveglie extends Plugin {

    @PluginMethod
    public void sync(PluginCall call) {
        try {
            MedAlarms.sync(getContext(), call.getArray("doses", new JSArray()));
            call.resolve();
        } catch (JSONException e) {
            call.reject("Elenco non valido", e);
        }
    }

    /** Dosi confermate dalla notifica e non ancora salvate dall'app */
    @PluginMethod
    public void taken(PluginCall call) {
        call.resolve(new JSObject().put("items", MedAlarms.taken(getContext())));
    }

    @PluginMethod
    public void saved(PluginCall call) {
        MedAlarms.forgetTaken(getContext(), call.getArray("ids", new JSArray()));
        call.resolve();
    }

    @PluginMethod
    public void clear(PluginCall call) {
        MedAlarms.clear(getContext());
        call.resolve();
    }
}
