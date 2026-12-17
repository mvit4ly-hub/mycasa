package it.mycasa.app;

import android.Manifest;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.telephony.TelephonyManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.Arrays;
import java.util.List;

/** Chiamata con un solo tocco. Senza permesso, o per i numeri di soccorso, si apre il tastierino con il numero scritto. */
@CapacitorPlugin(name = "Telefono", permissions = @Permission(alias = "chiamate", strings = { Manifest.permission.CALL_PHONE }))
public class Telefono extends Plugin {

    private static final List<String> SOS = Arrays.asList("112", "113", "114", "115", "117", "118", "1530");

    private boolean granted() {
        return getPermissionState("chiamate") == PermissionState.GRANTED;
    }

    /** Android non lascia chiamare i soccorsi direttamente a nessuna app: va confermato sul tastierino */
    private boolean emergency(String n) {
        if (SOS.contains(n)) return true;
        if (Build.VERSION.SDK_INT < 29) return false;
        try {
            return ((TelephonyManager) getContext().getSystemService(Context.TELEPHONY_SERVICE)).isEmergencyNumber(n);
        } catch (RuntimeException e) { // tablet senza telefono
            return false;
        }
    }

    @PluginMethod
    public void stato(PluginCall call) {
        call.resolve(new JSObject().put("permesso", granted()));
    }

    @PluginMethod
    public void permetti(PluginCall call) {
        if (granted()) stato(call);
        else requestPermissionForAlias("chiamate", call, "asked");
    }

    @PermissionCallback
    private void asked(PluginCall call) {
        stato(call);
    }

    @PluginMethod
    public void chiama(PluginCall call) {
        String n = call.getString("numero", "").replaceAll("[^\\d+]", "");
        if (n.isEmpty()) call.reject("Numero mancante");
        else if (granted() || emergency(n)) start(call);
        else requestPermissionForAlias("chiamate", call, "start");
    }

    @PermissionCallback
    private void start(PluginCall call) {
        String n = call.getString("numero", "").replaceAll("[^\\d+]", "");
        boolean direct = granted() && !emergency(n);
        Uri uri = Uri.fromParts("tel", n, null);
        try {
            getActivity().startActivity(new Intent(direct ? Intent.ACTION_CALL : Intent.ACTION_DIAL, uri));
            call.resolve(new JSObject().put("diretta", direct));
        } catch (ActivityNotFoundException | SecurityException e) {
            call.reject("Questo telefono non può chiamare", e);
        }
    }
}
