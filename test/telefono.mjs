// Ripete i passi di una persona su un telefono virtuale: aggiunge una medicina, chiude l'app, aspetta la sveglia.
import { _android } from 'playwright-core'
import { execSync } from 'node:child_process'
const PKG = 'it.mycasa.app', sh = c => execSync(`adb shell "${c}"`, { encoding: 'utf8' }).trim(), wait = s => new Promise(r => setTimeout(r, s * 1000))
const shown = () => (sh('dumpsys notification --noredact').match(/NotificationRecord\([^\n]*tag=medicina/g) || []).length
const tap = async re => { // tocca un pulsante di Android leggendo lo schermo
  for (let i = 0; i < 15; i++) {
    try { sh('uiautomator dump /sdcard/u.xml') } catch {}
    const n = (sh('cat /sdcard/u.xml').match(/<node [^>]*>/g) || []).find(n => re.test(n))
    if (n) { const [a, b, c, d] = n.match(/bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]/).slice(1).map(Number); sh(`input tap ${(a + c) / 2 | 0} ${(b + d) / 2 | 0}`); return true }
    await wait(1)
  }
  return false
}
const ok = (c, t) => { console.log(c ? 'OK  ' : 'ERR ', t); if (!c) { console.log(sh(`dumpsys alarm | grep -A4 ${PKG} | head -40`)); process.exitCode = 1; throw new Error(t) } }

const api = +sh('getprop ro.build.version.sdk')
if (api < 31) { console.log('Android', api, ': qui si provano solo le sveglie'); process.exit() }
setTimeout(() => { console.log('ERR  tempo scaduto'); process.exit(1) }, 15 * 60000).unref()
sh(`am start -n ${PKG}/it.mycasa.app.MainActivity`)
const [device] = await _android.devices(); device.setDefaultTimeout(90000)
let page = await (await device.webView({ pkg: PKG })).page(); page.setDefaultTimeout(60000)
console.log('Android', api, 'pagina', page.url())
await page.getByRole('button', { name: 'Salta' }).click()
await page.getByLabel('Il tuo nome').fill('Anna'); await page.getByLabel('Nome della famiglia').fill('Casa'); await page.getByRole('button', { name: 'Avanti' }).click()
// Ultimo passaggio: il comune. Se il servizio non risponde, si può continuare senza
await page.getByLabel('In che comune abiti?').fill('Roma'); const scelta = page.locator('.places button, button:has-text("Continua senza meteo")').first(); await scelta.waitFor(); console.log('comune:', (await scelta.innerText()).replace(/\n/g, ', ')); await scelta.click()
if (api >= 33) ok(await page.getByText('I promemoria sono spenti').count() || (await wait(2), await page.getByText('I promemoria sono spenti').count()), 'senza permesso compare l’avviso')
// Le tabelle partono chiuse
const apri = async pg => { const b = pg.locator('.foldb[aria-expanded=false]'); await pg.locator('.foldb').first().waitFor(); while (await b.count()) await b.first().click() }
await page.locator('nav button').nth(4).click(); await apri(page); await page.getByRole('button', { name: 'Aggiungi numero' }).click(); await page.getByLabel('Di chi è').fill('Medico'); await page.getByLabel('Telefono').fill('06 000 0001'); await page.getByRole('button', { name: 'Salva' }).click()
const top = () => sh('dumpsys activity activities | grep -E "ResumedActivity" | head -3'), state = () => (sh('dumpsys telephony.registry').match(/mCallState=(\d)/) || [])[1]
// Numero finto: sul telefono virtuale la chiamata è simulata e non esce
await page.getByRole('link', { name: 'Chiama Medico' }).click(); ok(await tap(/permission_allow_button"/), 'la prima volta Android chiede il permesso per le chiamate')
for (let i = 0; i < 12 && state() === '0'; i++) await wait(1)
ok(state() === '2', 'la chiamata parte da sola, stato ' + state()); sh('input keyevent KEYCODE_ENDCALL'); await wait(3); ok(state() === '0', 'chiamata chiusa')
for (let i = 0; i < 4 && !top().includes(PKG); i++) { sh('input keyevent KEYCODE_BACK'); await wait(1.5) }
ok(top().includes(PKG), 'dopo la telefonata si torna nell’app')
const shot = (await device.screenshot()).length; ok(shot > 40000, `la pagina è ancora lì, non vuota (${shot} byte)`)
// Lo strumento di prova resta ad aspettare una navigazione che non c'è: si riapre l'app
sh(`am force-stop ${PKG}`); await wait(2); sh(`am start -n ${PKG}/it.mycasa.app.MainActivity`); await wait(4)
// Il collegamento dello strumento può cadere mentre la pagina si ricarica: si riprova, ma solo se l'app non si è chiusa
const vivo = () => { try { return sh(`pidof ${PKG}`).trim() } catch { return '' } }, pid1 = vivo()
for (let i = 1; ; i++) try { page = await (await device.webView({ pkg: PKG })).page(); page.setDefaultTimeout(60000); await page.locator('nav button').first().waitFor(); break } catch (e) { console.log('collegamento caduto', i, 'app', pid1, vivo(), String(e).slice(0, 120)); console.log(sh(`logcat -d -b crash | tail -60`)); console.log(sh(`logcat -d -b events | grep -E 'am_(crash|kill|proc_died|proc_start|anr)' | grep ${PKG} | tail -12`)); console.log(sh(`logcat -d | grep -iE 'chromium|F DEBUG|AndroidRuntime|Capacitor' | tail -40`)); if (i > 2) throw e; if (!vivo()) { sh(`am start -n ${PKG}/it.mycasa.app.MainActivity`); await wait(6) } }
ok(!sh('logcat -d -b crash').includes(PKG), 'nessun arresto anomalo nel registro')
await page.locator('nav button').nth(2).click(); await page.getByRole('button', { name: 'Aggiungi', exact: true }).click()
await page.getByLabel('Nome').fill('Pastiglia di prova')
const at = new Date(Date.now() + 150000), hm = await page.evaluate(t => new Date(t).toTimeString().slice(0, 5), at.getTime())
await page.getByLabel('Orario 1').fill(hm); await page.getByRole('button', { name: 'Aggiungi medicina' }).click()
if (api >= 33) ok(await tap(/permission_allow_button"/), 'Android chiede il permesso e lo concedo')
await wait(3)
const alarm = sh('dumpsys alarm').split('\n').filter(l => l.includes(PKG))
ok(alarm.length, 'sveglia registrata in Android per le ' + hm)
sh('input keyevent KEYCODE_HOME'); await wait(2); sh(`am kill ${PKG}`); await wait(1)
let pid = ''; try { pid = sh(`pidof ${PKG}`) } catch {}
ok(!pid, 'app chiusa del tutto'); ok(shown() === 0, 'nessuna notifica prima dell’orario')
let t; for (t = 0; t < 200 && !shown(); t++) await wait(1)
ok(shown() === 1, `notifica arrivata ad app chiusa (attesi ${t} s)`)
const when = () => sh('dumpsys notification --noredact').match(/tag=medicina[\s\S]*?mUpdateTimeMs=(\d+)/)?.[1]
ok(/uid[^\n]*it.mycasa.app|USAGE_ALARM/.test(sh('dumpsys audio')), 'il telefono sta usando il volume della sveglia')
const first = when(); sh('dumpsys deviceidle force-idle'); console.log('telefono in risparmio energetico profondo')
for (t = 0; t < 340 && when() === first; t++) await wait(1)
ok(when() !== first && shown() === 1, `ha risuonato dopo ${t} s, sempre una sola notifica`)
sh('dumpsys deviceidle unforce')
sh('cmd statusbar expand-notifications'); await wait(2)
let done = await tap(/text="presa"/i); ok(done, 'toccato Presa')
await wait(12); ok(shown() === 0, 'notifica sparita')
const p2 = await (await device.webView({ pkg: PKG })).page(); await p2.locator('nav button').nth(2).click(); await apri(p2); await wait(2)
ok(await p2.getByRole('checkbox', { name: /Pastiglia di prova/ }).getAttribute('aria-checked') === 'true', 'segnata come presa nell’app')
await device.close(); process.exit()
