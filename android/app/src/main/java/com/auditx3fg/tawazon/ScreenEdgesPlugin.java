package com.auditx3fg.tawazon;

import android.graphics.Color;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Colours the strips behind the clock and the home bar, seen where an older phone keeps the page out of them. */
@CapacitorPlugin(name = "ScreenEdges")
public class ScreenEdgesPlugin extends Plugin {

    @PluginMethod
    public void paint(PluginCall call) {
        int color;
        try {
            color = Color.parseColor(call.getString("color", ""));
        } catch (IllegalArgumentException error) {
            call.reject("Not a colour");
            return;
        }
        getBridge().executeOnMainThread(() -> {
            getActivity().getWindow().getDecorView().setBackgroundColor(color);
            call.resolve();
        });
    }
}
