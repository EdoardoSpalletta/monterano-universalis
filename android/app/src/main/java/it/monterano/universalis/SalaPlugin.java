package it.monterano.universalis;

import android.util.Base64;
import android.view.WindowManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/** Il ponte tra il gioco e la stanza sul wifi. Gli eventi arrivano tutti su "sala": {che: entra | esce | testo | chiuso, id, testo}. */
@CapacitorPlugin(name = "Sala")
public class SalaPlugin extends Plugin {
    private static final int PORTA = 4173;
    private Sala sala;
    private Sala.Ospite ospite;

    private void dico(String che, String id, String testo) {
        JSObject o = new JSObject();
        o.put("che", che);
        o.put("id", id);
        o.put("testo", testo);
        notifyListeners("sala", o, true);
    }

    /** Durante una partita insieme lo schermo resta acceso: se si spegne chi ospita, si fermano tutti. */
    private void sveglio(boolean si) {
        getActivity().runOnUiThread(() -> {
            if (si) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
    }

    private synchronized void chiudiTutto() {
        if (sala != null) sala.chiudi();
        if (ospite != null) ospite.chiudi();
        sala = null;
        ospite = null;
        sveglio(false);
    }

    @PluginMethod
    public void apri(PluginCall call) {
        try {
            chiudiTutto();
            Map<String, Sala.Pagina> pagine = new HashMap<>();
            JSONArray f = call.getArray("file", new JSArray());
            for (int i = 0; i < f.length(); i++) {
                JSONObject x = f.getJSONObject(i);
                pagine.put(x.getString("nome"), new Sala.Pagina(x.getString("tipo"), Base64.decode(x.getString("dati"), Base64.DEFAULT)));
            }
            sala = new Sala(PORTA, pagine, new Sala.Regista() {
                public void entra(String id) { dico("entra", id, null); }
                public void esce(String id) { dico("esce", id, null); }
                public void testo(String id, String t) { dico("testo", id, t); }
            });
            sala.cartello(call.getString("cartello", "{}"));
            sveglio(true);
            JSObject r = new JSObject();
            r.put("porta", sala.porta());
            r.put("indirizzi", new JSArray(Sala.indirizzi()));
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void cartello(PluginCall call) {
        if (sala != null) sala.cartello(call.getString("testo", "{}"));
        call.resolve();
    }

    /** Chi ospita: a tutti, o solo ad "a". Chi è ospite: a chi tiene la stanza. */
    @PluginMethod
    public void invia(PluginCall call) {
        String t = call.getString("testo", "");
        if (sala != null) sala.invia(call.getString("a"), t);
        else if (ospite != null) ospite.invia(t);
        call.resolve();
    }

    @PluginMethod
    public void caccia(PluginCall call) {
        if (sala != null) sala.caccia(call.getString("id", ""));
        call.resolve();
    }

    @PluginMethod
    public void cerca(PluginCall call) {
        new Thread(() -> {
            List<String> l = Sala.cerca(Sala.indirizzi(), PORTA);
            JSObject r = new JSObject();
            r.put("stanze", new JSArray(l));
            r.put("indirizzi", new JSArray(Sala.indirizzi()));
            call.resolve(r);
        }).start();
    }

    @PluginMethod
    public void entra(PluginCall call) {
        new Thread(() -> {
            try {
                chiudiTutto();
                Sala.Ospite[] io = new Sala.Ospite[1];
                io[0] = new Sala.Ospite(call.getString("indirizzo", ""), call.getInt("porta", PORTA), call.getString("id", ""), new Sala.Ospite.Ascolto() {
                    public void testo(String t) { if (ospite == io[0]) dico("testo", null, t); }
                    public void chiuso() { if (ospite == io[0]) dico("chiuso", null, null); }
                });
                ospite = io[0];
                sveglio(true);
                call.resolve();
                io[0].ascolta();
            } catch (Exception e) {
                call.reject(String.valueOf(e.getMessage()));
            }
        }).start();
    }

    @PluginMethod
    public void chiudi(PluginCall call) {
        chiudiTutto();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        chiudiTutto();
    }
}
