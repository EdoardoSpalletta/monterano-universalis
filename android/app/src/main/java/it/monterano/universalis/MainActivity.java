package it.monterano.universalis;

import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle stato) {
        registerPlugin(SalaPlugin.class);
        super.onCreate(stato);
        // il tasto indietro chiude prima quello che è aperto nel gioco (src/ui/web.ts); se non c'è niente, l'app va in secondo piano
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                getBridge().getWebView().evaluateJavascript("!!(window.indietro&&window.indietro())", r -> {
                    if (!"true".equals(r)) moveTaskToBack(true);
                });
            }
        });
    }
}
