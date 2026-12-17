package it.mycasa.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Riceve la sveglia, "Tra 1 ora" e il riavvio del telefono. */
public class MedReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context c, Intent i) {
        String a = String.valueOf(i.getAction());
        if (a.equals("dopo")) MedAlarms.snooze(c, String.valueOf(i.getStringExtra("dose")));
        else if (a.equals("suona")) MedAlarms.ring(c);
        else MedAlarms.schedule(c); // riavvio, aggiornamento dell'app, cambio dell'ora
    }
}
