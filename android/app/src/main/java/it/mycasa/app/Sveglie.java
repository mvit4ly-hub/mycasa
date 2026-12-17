package it.mycasa.app;

import android.app.AlarmManager;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.app.NotificationManagerCompat;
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

    /** Tutto ciò che può impedire alla sveglia di suonare */
    @PluginMethod
    public void status(PluginCall call) {
        Context c = getContext();
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
        call.resolve(new JSObject()
            .put("notifications", NotificationManagerCompat.from(c).areNotificationsEnabled() && !MedAlarms.muted(c))
            .put("exact", Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms())
            .put("battery", pm.isIgnoringBatteryOptimizations(c.getPackageName()))
            .put("ringtone", true)
            .put("maker", Build.MANUFACTURER)
            .put("next", MedAlarms.next(c)));
    }

    /** Apre la richiesta o la pagina di Android giusta */
    @PluginMethod
    public void fix(PluginCall call) {
        String what = call.getString("what", ""), pkg = getContext().getPackageName();
        Uri uri = Uri.parse("package:" + pkg);
        Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, uri);
        if (what.equals("battery")) i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, uri);
        if (what.equals("exact") && Build.VERSION.SDK_INT >= 31) i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, uri);
        if (what.equals("sound") && Build.VERSION.SDK_INT >= 26) i = new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, pkg).putExtra(Settings.EXTRA_CHANNEL_ID, MedAlarms.CHANNEL);
        if (what.equals("notifications") && Build.VERSION.SDK_INT >= 26) i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, pkg);
        try {
            getActivity().startActivity(i);
        } catch (ActivityNotFoundException e) {
            getActivity().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, uri));
        }
        call.resolve();
    }

    @PluginMethod
    public void clear(PluginCall call) {
        MedAlarms.clear(getContext());
        call.resolve();
    }
}
