package it.mycasa.app;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle state) {
        registerPlugin(Sveglie.class);
        registerPlugin(Telefono.class);
        super.onCreate(state);
        if (state == null) presa(getIntent());
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        presa(i);
    }

    private void presa(Intent i) {
        if (i != null && "presa".equals(i.getAction()) && i.getStringExtra("dose") != null) MedAlarms.take(this, i.getStringExtra("dose"));
    }
}
