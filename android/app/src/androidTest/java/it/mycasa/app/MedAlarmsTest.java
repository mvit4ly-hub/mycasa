package it.mycasa.app;

import static org.junit.Assert.*;

import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.service.notification.StatusBarNotification;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import androidx.test.uiautomator.By;
import androidx.test.uiautomator.BySelector;
import androidx.test.uiautomator.Direction;
import androidx.test.uiautomator.StaleObjectException;
import androidx.test.uiautomator.UiDevice;
import androidx.test.uiautomator.UiObject2;
import androidx.test.uiautomator.Until;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Su un telefono virtuale: con 7 secondi al posto dei 5 minuti. */
@RunWith(AndroidJUnit4.class)
public class MedAlarmsTest {

    Context c = InstrumentationRegistry.getInstrumentation().getTargetContext();

    @Before
    public void start() {
        if (Build.VERSION.SDK_INT >= 33) InstrumentationRegistry.getInstrumentation().getUiAutomation().grantRuntimePermission(c.getPackageName(), "android.permission.POST_NOTIFICATIONS");
        MedAlarms.every = 7000;
        MedAlarms.clear(c);
    }

    @After
    public void end() {
        MedAlarms.clear(c);
    }

    JSONObject dose(String id, String med, long in) throws Exception {
        return new JSONObject().put("id", id).put("med", med).put("at", System.currentTimeMillis() + in).put("title", "Pastiglia " + id).put("body", "Prova");
    }

    StatusBarNotification shown(String id) {
        for (StatusBarNotification n : ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).getActiveNotifications())
            if (MedAlarms.TAG.equals(n.getTag()) && n.getId() == id.hashCode()) return n;
        return null;
    }

    StatusBarNotification waitFor(String id, long after, int seconds) throws Exception {
        for (int i = 0; i < seconds * 5; i++) {
            StatusBarNotification n = shown(id);
            if (n != null && n.getPostTime() > after) return n;
            Thread.sleep(200);
        }
        return null;
    }

    /** Apre la tendina e tocca il pulsante, come farebbe una persona */
    void tap(String text) throws Exception {
        UiDevice d = UiDevice.getInstance(InstrumentationRegistry.getInstrumentation());
        d.wakeUp();
        d.executeShellCommand("wm dismiss-keyguard");
        d.openNotification();
        BySelector button = By.text(Pattern.compile(text, Pattern.CASE_INSENSITIVE));
        for (int i = 0; i < 4; i++) {
            UiObject2 b = d.wait(Until.findObject(button), 4000);
            if (b != null) {
                try {
                    b.click();
                    return;
                } catch (StaleObjectException e) { // ha appena risuonato: riprova
                    continue;
                }
            }
            UiObject2 t = d.findObject(By.textStartsWith("Pastiglia"));
            if (t != null) t.swipe(Direction.DOWN, 1f); // allarga la notifica
        }
        fail("pulsante non trovato: " + text);
    }

    @Test
    public void suonaFinoAPresa() throws Exception {
        MedAlarms.sync(c, new JSONArray().put(dose("a", "m", 3000)));
        assertNull(shown("a"));
        StatusBarNotification first = waitFor("a", 0, 30);
        assertNotNull("non ha suonato", first);
        StatusBarNotification second = waitFor("a", first.getPostTime(), 40);
        assertNotNull("non ha risuonato", second);
        StatusBarNotification third = waitFor("a", second.getPostTime(), 40);
        assertNotNull("non ha risuonato la terza volta", third);
        if (Build.VERSION.SDK_INT >= 26) {
            android.app.NotificationChannel ch = ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).getNotificationChannel(MedAlarms.CHANNEL);
            assertTrue(ch.getSound().toString().endsWith("/raw/suoneria"));
            assertEquals(android.media.AudioAttributes.USAGE_ALARM, ch.getAudioAttributes().getUsage());
            android.media.MediaPlayer mp = android.media.MediaPlayer.create(c, ch.getSound());
            assertNotNull("suoneria illeggibile", mp);
            assertTrue(mp.getDuration() > 15000);
            mp.release();
        }
        // "Presa" dalla notifica: apre l'app e smette
        tap("Presa");
        for (int i = 0; i < 100 && MedAlarms.taken(c).length() == 0; i++) Thread.sleep(200);
        assertEquals(1, MedAlarms.taken(c).length());
        assertEquals("a", MedAlarms.taken(c).getJSONObject(0).getString("id"));
        Thread.sleep(16000);
        assertNull("suona ancora dopo la conferma", shown("a"));
        // Anche se l'app rimanda l'elenco prima di aver salvato
        MedAlarms.sync(c, new JSONArray().put(dose("a", "m", -20000)));
        MedAlarms.ring(c);
        assertNull(shown("a"));
        MedAlarms.forgetTaken(c, new JSONArray().put("a"));
        assertEquals(0, MedAlarms.taken(c).length());
    }

    @Test
    public void confermaNellAppFermaLaSveglia() throws Exception {
        MedAlarms.sync(c, new JSONArray().put(dose("b", "m", 2000)));
        StatusBarNotification n = waitFor("b", 0, 30);
        assertNotNull(n);
        MedAlarms.sync(c, new JSONArray());
        Thread.sleep(12000);
        assertNull(shown("b"));
    }

    @Test
    public void doseVecchiaNonParteDiColpo() throws Exception {
        MedAlarms.sync(c, new JSONArray().put(dose("c", "m", -60000)));
        MedAlarms.ring(c);
        assertNull(shown("c"));
    }

    @Test
    public void traUnOra() throws Exception {
        MedAlarms.sync(c, new JSONArray().put(dose("d", "m", 1000)));
        StatusBarNotification n = waitFor("d", 0, 30);
        assertNotNull(n);
        tap("Tra 1 ora");
        Thread.sleep(12000);
        assertNull(shown("d"));
    }

    @Test
    public void doseSuccessivaSostituisceLaPrecedente() throws Exception {
        MedAlarms.sync(c, new JSONArray().put(dose("e1", "m", 1000)).put(dose("e2", "m", 12000)));
        assertNotNull(waitFor("e1", 0, 30));
        assertNotNull(waitFor("e2", 0, 40));
        Thread.sleep(12000);
        assertNull(shown("e1"));
        assertNotNull(shown("e2"));
    }

    /** Le note usano la stessa sveglia, ma il pulsante dice "Fatto". */
    @Test
    public void notaConFatto() throws Exception {
        MedAlarms.sync(c, new JSONArray().put(dose("nota", "nota:x", 1500).put("button", "Fatto")));
        for (int i = 0; i < 40 && shown("nota") == null; i++) Thread.sleep(500);
        assertNotNull(shown("nota"));
        assertEquals("Fatto", shown("nota").getNotification().actions[0].title.toString());
        MedAlarms.take(c, "nota");
        assertEquals("nota:x", MedAlarms.taken(c).getJSONObject(0).getString("med"));
    }
}
