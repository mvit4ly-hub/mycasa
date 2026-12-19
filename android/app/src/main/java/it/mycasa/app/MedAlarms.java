package it.mycasa.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Sveglia delle medicine e delle note: una notifica per volta, che risuona ogni 5 minuti finché non viene confermata.
 * C'è sempre una sola sveglia di sistema, la prossima: funziona ad app chiusa, senza rete e dopo un riavvio.
 */
public final class MedAlarms {

    static long every = 5 * 60_000L;
    static final long SNOOZE = 60 * 60_000L;
    static final long MAX = 24 * 60 * 60_000L; // dopo un giorno smette comunque
    static final String CHANNEL = "suoneria-medicine";
    static final String TAG = "medicina";

    private MedAlarms() {}

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("sveglie", Context.MODE_PRIVATE);
    }

    private static JSONArray array(Context c, String key) {
        try {
            return new JSONArray(prefs(c).getString(key, "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    /** Sostituisce l'elenco. Una dose già passata resta solo se stava suonando: le vecchie non partono di colpo. */
    static synchronized void sync(Context c, JSONArray doses) throws JSONException {
        long now = System.currentTimeMillis();
        JSONArray old = array(c, "doses"), out = new JSONArray();
        for (int i = 0; i < doses.length(); i++) {
            JSONObject d = new JSONObject(doses.getJSONObject(i).toString());
            JSONObject was = find(old, d.getString("id"));
            // "era programmata": copre anche la dose scattata mentre l'app si apriva
            if (d.getLong("at") <= now && was == null) continue;
            if (isTaken(c, d.getString("id"))) continue;
            if (was != null && was.optLong("at") == d.getLong("at")) d.put("next", was.optLong("next", d.getLong("at")));
            else d.put("next", d.getLong("at"));
            if (d.getLong("at") <= now && now - d.getLong("at") > MAX) continue;
            out.put(d);
        }
        for (int i = 0; i < old.length(); i++) {
            String id = old.getJSONObject(i).getString("id");
            if (find(out, id) == null) hide(c, id);
        }
        save(c, out);
        schedule(c);
    }

    /** Scatta la sveglia: suona ciò che è in attesa e prepara la prossima. */
    static synchronized void ring(Context c) {
        long now = System.currentTimeMillis();
        JSONArray in = array(c, "doses"), out = new JSONArray();
        for (int i = 0; i < in.length(); i++) {
            JSONObject d = in.optJSONObject(i);
            long at = d.optLong("at");
            if (d.optLong("next") <= now) {
                if (now - at > MAX || replaced(in, d, now)) {
                    hide(c, d.optString("id"));
                    continue;
                }
                show(c, d);
                try {
                    d.put("next", now + every);
                } catch (JSONException ignored) {}
            }
            out.put(d);
        }
        save(c, out);
        schedule(c);
    }

    /** È già ora della dose successiva della stessa medicina: suona solo quella. */
    private static boolean replaced(JSONArray all, JSONObject d, long now) {
        for (int i = 0; i < all.length(); i++) {
            JSONObject o = all.optJSONObject(i);
            if (o.optString("med").equals(d.optString("med")) && o.optLong("at") > d.optLong("at") && o.optLong("at") <= now) return true;
        }
        return false;
    }

    /** "Presa" o "Fatto" toccato nella notifica: smette subito; l'app salva la conferma appena ha i dati. */
    static synchronized void take(Context c, String id) {
        JSONArray in = array(c, "doses"), out = new JSONArray(), taken = array(c, "taken");
        for (int i = 0; i < in.length(); i++) {
            JSONObject d = in.optJSONObject(i);
            if (!d.optString("id").equals(id)) {
                out.put(d);
                continue;
            }
            if (find(taken, id) != null) continue;
            try {
                taken.put(new JSONObject(d.toString()).put("takenAt", System.currentTimeMillis()));
            } catch (JSONException ignored) {}
        }
        prefs(c).edit().putString("taken", taken.toString()).apply();
        hide(c, id);
        save(c, out);
        schedule(c);
    }

    static synchronized void snooze(Context c, String id) {
        JSONArray all = array(c, "doses");
        JSONObject d = find(all, id);
        if (d == null) return;
        try {
            d.put("next", System.currentTimeMillis() + SNOOZE);
        } catch (JSONException ignored) {}
        hide(c, id);
        save(c, all);
        schedule(c);
    }

    static JSONArray taken(Context c) {
        return array(c, "taken");
    }

    private static boolean isTaken(Context c, String id) {
        return find(taken(c), id) != null;
    }

    static synchronized void forgetTaken(Context c, JSONArray ids) {
        JSONArray in = taken(c), out = new JSONArray();
        for (int i = 0; i < in.length(); i++) {
            boolean gone = false;
            for (int j = 0; j < ids.length(); j++) if (in.optJSONObject(i).optString("id").equals(ids.optString(j))) gone = true;
            if (!gone) out.put(in.optJSONObject(i));
        }
        prefs(c).edit().putString("taken", out.toString()).apply();
    }

    static synchronized void clear(Context c) {
        JSONArray all = array(c, "doses");
        for (int i = 0; i < all.length(); i++) hide(c, all.optJSONObject(i).optString("id"));
        prefs(c).edit().clear().apply();
        schedule(c);
    }

    private static JSONObject find(JSONArray a, String id) {
        for (int i = 0; i < a.length(); i++) if (a.optJSONObject(i).optString("id").equals(id)) return a.optJSONObject(i);
        return null;
    }

    private static void save(Context c, JSONArray doses) {
        prefs(c).edit().putString("doses", doses.toString()).commit();
    }

    static void schedule(Context c) {
        JSONArray all = array(c, "doses");
        long next = Long.MAX_VALUE;
        for (int i = 0; i < all.length(); i++) next = Math.min(next, all.optJSONObject(i).optLong("next"));
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, MedReceiver.class).setAction("suona"),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (next == Long.MAX_VALUE) {
            am.cancel(pi);
            return;
        }
        next = Math.max(next, System.currentTimeMillis() + 500);
        // Come la sveglia dell'orologio: è la sola che i telefoni rispettano sempre, anche in risparmio energetico
        if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) {
            PendingIntent open = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(next, open), pi);
        }
        else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi);
    }

    /** Orario della prossima sveglia, 0 se non ce n'è */
    static long next(Context c) {
        JSONArray all = array(c, "doses");
        long next = Long.MAX_VALUE;
        for (int i = 0; i < all.length(); i++) next = Math.min(next, all.optJSONObject(i).optLong("next"));
        return next == Long.MAX_VALUE ? 0 : next;
    }

    private static final long[] BUZZ = { 0, 600, 400, 600, 400, 600, 1200, 600, 400, 600, 400, 600 };

    private static Uri sound(Context c) {
        return Uri.parse("android.resource://" + c.getPackageName() + "/raw/suoneria");
    }

    private static void channel(Context c, NotificationManager nm) {
        if (Build.VERSION.SDK_INT < 26) return;
        nm.deleteNotificationChannel("sveglia-medicine"); // quello senza suoneria
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Promemoria, finché non confermi", NotificationManager.IMPORTANCE_HIGH);
        // Suona col volume della sveglia: si sente anche se il telefono è in silenzioso
        ch.setSound(sound(c), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        ch.enableVibration(true);
        ch.setVibrationPattern(BUZZ);
        ch.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        nm.createNotificationChannel(ch);
    }

    /** L'utente ha spento proprio questo tipo di notifica? */
    static boolean muted(Context c) {
        if (Build.VERSION.SDK_INT < 26) return false;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        channel(c, nm);
        return nm.getNotificationChannel(CHANNEL).getImportance() == NotificationManager.IMPORTANCE_NONE;
    }

    private static void hide(Context c, String id) {
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(TAG, id.hashCode());
    }

    private static void show(Context c, JSONObject d) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        channel(c, nm);
        String id = d.optString("id");
        int n = id.hashCode(), flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        Intent presa = new Intent(open).setAction("presa").putExtra("dose", id);
        Intent dopo = new Intent(c, MedReceiver.class).setAction("dopo").putExtra("dose", id);
        Notification x = new NotificationCompat.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_mycasa)
            .setColor(0xFFCF4A34)
            .setContentTitle(d.optString("title"))
            .setContentText(d.optString("body"))
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setSound(sound(c), AudioManager.STREAM_ALARM)
            .setVibrate(BUZZ)
            .setWhen(d.optLong("at"))
            .setShowWhen(true)
            .setContentIntent(PendingIntent.getActivity(c, n, open.setAction("apri"), flags))
            .addAction(0, d.optString("button", "Presa"), PendingIntent.getActivity(c, n, presa, flags))
            .addAction(0, "Tra 1 ora", PendingIntent.getBroadcast(c, n, dopo, flags))
            .build();
        // Tolta e rimessa: così torna in primo piano e suona di nuovo, senza accumularsi
        nm.cancel(TAG, n);
        nm.notify(TAG, n, x);
    }
}
