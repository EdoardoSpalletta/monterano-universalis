package it.monterano.universalis;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle stato) {
        registerPlugin(SalaPlugin.class);
        super.onCreate(stato);
    }
}
