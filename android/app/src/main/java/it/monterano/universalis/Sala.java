package it.monterano.universalis;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

/**
 * La stanza sul wifi, senza niente di Android dentro: si prova anche sul computer.
 * Un solo piccolo server fa due cose: consegna le pagine del gioco a chi arriva dal browser e passa i messaggi tra i telefoni (WebSocket).
 */
public class Sala {
    /** Chi ascolta: il gioco di chi ospita. id è quello scelto dal telefono che entra. */
    public interface Regista {
        void entra(String id);
        void esce(String id);
        void testo(String id, String testo);
    }

    public static class Pagina {
        final String tipo;
        final byte[] dati;
        public Pagina(String tipo, byte[] dati) { this.tipo = tipo; this.dati = dati; }
    }

    static final int MASSIMO = 2 * 1024 * 1024, OSPITI = 12, SILENZIO = 75000;

    private final ServerSocket porta;
    private final Map<String, Pagina> pagine;
    private final Map<String, Filo> ospiti = new ConcurrentHashMap<>();
    private final ExecutorService fili = Executors.newCachedThreadPool();
    private final Regista regista;
    private volatile String cartello = "{}";
    private volatile boolean aperta = true;

    public Sala(int prima, Map<String, Pagina> pagine, Regista regista) throws IOException {
        this.pagine = pagine;
        this.regista = regista;
        ServerSocket s = null;
        for (int p = prima; s == null && p < prima + 5; p++) {
            ServerSocket q = new ServerSocket();
            try { q.setReuseAddress(true); q.bind(new InetSocketAddress(p)); s = q; } catch (IOException e) { q.close(); }
        }
        if (s == null) throw new IOException("porta occupata");
        porta = s;
        fili.execute(() -> {
            while (aperta) {
                try { Socket c = porta.accept(); fili.execute(() -> servi(c)); } catch (IOException | RuntimeException e) { if (!aperta) return; }
            }
        });
    }

    public int porta() { return porta.getLocalPort(); }
    /** Quello che vede chi cerca una stanza: nome, posti, versione. */
    public void cartello(String json) { cartello = json; }
    public void invia(String a, String testo) {
        if (a == null) for (Filo f : ospiti.values()) f.scrivi(testo);
        else { Filo f = ospiti.get(a); if (f != null) f.scrivi(testo); }
    }
    public void caccia(String id) { Filo f = ospiti.get(id); if (f != null) f.chiudi(); }
    public void chiudi() {
        aperta = false;
        try { porta.close(); } catch (IOException e) { /* già chiusa */ }
        for (Filo f : ospiti.values()) f.chiudi();
        fili.shutdown();
    }

    private void servi(Socket c) {
        try {
            c.setSoTimeout(10000);
            c.setTcpNoDelay(true);
            InputStream in = new BufferedInputStream(c.getInputStream());
            String riga = riga(in), chiave = null, r;
            if (riga == null) { c.close(); return; }
            int n = 0;
            while ((r = riga(in)) != null && !r.isEmpty() && n++ < 80) if (r.toLowerCase().startsWith("sec-websocket-key:")) chiave = r.substring(18).trim();
            String[] q = riga.split(" ");
            String via = q.length > 1 ? q[1] : "/", dopo = "";
            int d = via.indexOf('?');
            if (d >= 0) { dopo = via.substring(d + 1); via = via.substring(0, d); }
            if (chiave != null && via.equals("/filo")) { filo(c, in, chiave, dopo); return; }
            if (via.equals("/sala")) rispondi(c, "200 OK", "application/json; charset=utf-8", cartello.getBytes(StandardCharsets.UTF_8));
            else {
                Pagina p = pagine.get(via.equals("/") ? "index.html" : via.substring(1));
                if (p == null) rispondi(c, "404 Not Found", "text/plain", "niente".getBytes(StandardCharsets.UTF_8));
                else rispondi(c, "200 OK", p.tipo, p.dati);
            }
            c.close();
        } catch (IOException | RuntimeException e) {
            try { c.close(); } catch (IOException x) { /* già chiuso */ }
        }
    }

    private static void rispondi(Socket c, String stato, String tipo, byte[] b) throws IOException {
        OutputStream o = c.getOutputStream();
        o.write(("HTTP/1.1 " + stato + "\r\nContent-Type: " + tipo + "\r\nContent-Length: " + b.length + "\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.ISO_8859_1));
        o.write(b);
        o.flush();
    }

    private void filo(Socket c, InputStream in, String chiave, String dopo) throws IOException {
        String id = "";
        for (String p : dopo.split("&")) if (p.startsWith("id=")) id = p.substring(3);
        if (!id.matches("[A-Za-z0-9]{4,40}") || (ospiti.size() >= OSPITI && !ospiti.containsKey(id))) { rispondi(c, "403 Forbidden", "text/plain", new byte[0]); c.close(); return; }
        c.getOutputStream().write(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + accetta(chiave) + "\r\n\r\n").getBytes(StandardCharsets.ISO_8859_1));
        c.setSoTimeout(SILENZIO);
        final String io = id;
        Filo[] mio = new Filo[1];
        mio[0] = new Filo(c, in, false, new Orecchio() {
            public void testo(String t) { if (ospiti.get(io) == mio[0]) regista.testo(io, t); }
            public void chiuso() { if (ospiti.remove(io, mio[0])) regista.esce(io); }
        });
        Filo vecchio = ospiti.put(io, mio[0]); // chi rientra prende il posto del suo filo caduto
        if (vecchio != null) vecchio.chiudi();
        fili.execute(mio[0]::scrittore);
        regista.entra(io);
        mio[0].leggi();
    }

    interface Orecchio { void testo(String t); void chiuso(); }

    /** Un collegamento WebSocket, da una parte o dall'altra. */
    static class Filo {
        private final Socket c;
        private final InputStream in;
        private final boolean cliente;
        private final Orecchio o;
        private final LinkedBlockingQueue<byte[]> coda = new LinkedBlockingQueue<>();
        private final Random caso = new Random();
        private volatile boolean vivo = true;

        Filo(Socket c, InputStream in, boolean cliente, Orecchio o) { this.c = c; this.in = in; this.cliente = cliente; this.o = o; }

        void scrivi(String t) { if (vivo) coda.add(pacco(1, t.getBytes(StandardCharsets.UTF_8))); }

        void scrittore() {
            try {
                OutputStream out = c.getOutputStream();
                while (vivo) {
                    byte[] b = coda.poll(20, TimeUnit.SECONDS);
                    out.write(b != null ? b : pacco(9, new byte[0])); // ogni tanto un ping, così chi sparisce si nota
                    out.flush();
                }
            } catch (IOException | InterruptedException e) { chiudi(); }
        }

        private byte[] pacco(int tipo, byte[] d) {
            ByteArrayOutputStream b = new ByteArrayOutputStream(d.length + 14);
            int m = cliente ? 128 : 0;
            b.write(128 | tipo);
            if (d.length < 126) b.write(m | d.length);
            else if (d.length < 65536) { b.write(m | 126); b.write(d.length >> 8); b.write(d.length); }
            else { b.write(m | 127); for (int i = 0; i < 4; i++) b.write(0); for (int i = 24; i >= 0; i -= 8) b.write(d.length >> i); }
            if (cliente) {
                byte[] k = new byte[4];
                caso.nextBytes(k);
                b.write(k, 0, 4);
                for (int i = 0; i < d.length; i++) b.write(d[i] ^ k[i & 3]);
            } else b.write(d, 0, d.length);
            return b.toByteArray();
        }

        void leggi() {
            ByteArrayOutputStream tutto = new ByteArrayOutputStream();
            try {
                while (vivo) {
                    int a = byteIn(), b = byteIn(), tipo = a & 15;
                    long n = b & 127;
                    if (n == 126) n = (byteIn() << 8) | byteIn();
                    else if (n == 127) { n = 0; for (int i = 0; i < 8; i++) n = (n << 8) | byteIn(); }
                    if (n < 0 || n + tutto.size() > MASSIMO) throw new IOException("troppo lungo");
                    byte[] k = (b & 128) != 0 ? pieno(4) : null, d = pieno((int) n);
                    if (k != null) for (int i = 0; i < d.length; i++) d[i] ^= k[i & 3];
                    if (tipo == 8) break;
                    if (tipo == 9) { coda.add(pacco(10, d)); continue; }
                    if (tipo == 10) continue;
                    tutto.write(d, 0, d.length);
                    if ((a & 128) != 0) { String t = new String(tutto.toByteArray(), StandardCharsets.UTF_8); tutto.reset(); o.testo(t); }
                }
            } catch (IOException | RuntimeException e) { /* filo caduto */ }
            chiudi();
            o.chiuso();
        }

        private int byteIn() throws IOException { int x = in.read(); if (x < 0) throw new IOException("finito"); return x; }
        private byte[] pieno(int n) throws IOException { byte[] b = new byte[n]; for (int i = 0; i < n; ) { int r = in.read(b, i, n - i); if (r < 0) throw new IOException("finito"); i += r; } return b; }

        void chiudi() { vivo = false; try { c.close(); } catch (IOException e) { /* già chiuso */ } }
    }

    /** Il telefono che entra in una stanza dall'app. */
    public static class Ospite {
        public interface Ascolto { void testo(String t); void chiuso(); }
        private final Filo f;
        public Ospite(String indirizzo, int porta, String id, Ascolto a) throws IOException {
            Socket c = new Socket();
            c.connect(new InetSocketAddress(indirizzo, porta), 4000);
            c.setTcpNoDelay(true);
            c.setSoTimeout(6000);
            byte[] k = new byte[16];
            new Random().nextBytes(k);
            c.getOutputStream().write(("GET /filo?id=" + id + " HTTP/1.1\r\nHost: " + indirizzo + "\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: " + base64(k) + "\r\nSec-WebSocket-Version: 13\r\n\r\n").getBytes(StandardCharsets.ISO_8859_1));
            InputStream in = new BufferedInputStream(c.getInputStream());
            String r = riga(in);
            if (r == null || !r.contains(" 101 ")) { c.close(); throw new IOException("stanza piena"); }
            while ((r = riga(in)) != null && !r.isEmpty()) { /* intestazioni */ }
            c.setSoTimeout(SILENZIO);
            f = new Filo(c, in, true, new Orecchio() { public void testo(String t) { a.testo(t); } public void chiuso() { a.chiuso(); } });
            new Thread(f::scrittore).start();
        }
        public void ascolta() { new Thread(f::leggi).start(); }
        public void invia(String t) { f.scrivi(t); }
        public void chiudi() { f.chiudi(); }
    }

    /** Gli indirizzi di questo telefono nella rete di casa, prima il wifi. */
    public static List<String> indirizzi() {
        List<String> l = new ArrayList<>();
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!n.isUp() || n.isLoopback()) continue;
                String nome = n.getName();
                for (InetAddress a : Collections.list(n.getInetAddresses())) if (a instanceof Inet4Address && a.isSiteLocalAddress()) {
                    boolean wifi = nome.startsWith("wlan") || nome.startsWith("ap") || nome.startsWith("swlan") || nome.startsWith("eth");
                    boolean cellulare = nome.startsWith("rmnet") || nome.startsWith("ccmni") || nome.startsWith("tun");
                    if (wifi) l.add(0, a.getHostAddress()); else if (!cellulare) l.add(a.getHostAddress());
                }
            }
        } catch (IOException e) { /* senza rete */ }
        return l;
    }

    /** Bussa a tutti gli indirizzi della stessa rete e raccoglie i cartelli delle stanze aperte: "indirizzo:porta json". */
    public static List<String> cerca(List<String> miei, int prima) {
        List<String> trovate = Collections.synchronizedList(new ArrayList<>());
        ExecutorService e = Executors.newFixedThreadPool(64);
        for (String mio : miei) {
            String rete = mio.substring(0, mio.lastIndexOf('.') + 1);
            for (int i = 1; i < 255; i++) for (int p = prima; p < prima + 2; p++) {
                final String a = rete + i;
                final int q = p;
                e.execute(() -> { try { String s = cartelloDi(a, q); if (s != null) trovate.add(a + ":" + q + " " + s); } catch (IOException x) { /* nessuno in casa */ } });
            }
        }
        e.shutdown();
        try { e.awaitTermination(9, TimeUnit.SECONDS); } catch (InterruptedException x) { Thread.currentThread().interrupt(); }
        e.shutdownNow();
        return new ArrayList<>(trovate);
    }

    static String cartelloDi(String a, int p) throws IOException {
        try (Socket c = new Socket()) {
            c.connect(new InetSocketAddress(a, p), 700);
            c.setSoTimeout(1500);
            c.getOutputStream().write(("GET /sala HTTP/1.1\r\nHost: " + a + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.ISO_8859_1));
            InputStream in = new BufferedInputStream(c.getInputStream());
            String r = riga(in);
            if (r == null || !r.contains(" 200 ")) return null;
            while ((r = riga(in)) != null && !r.isEmpty()) { /* intestazioni */ }
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            for (int x; (x = in.read()) >= 0 && b.size() < 4000; ) b.write(x);
            String s = new String(b.toByteArray(), StandardCharsets.UTF_8);
            return s.contains("\"monterano\"") ? s : null;
        }
    }

    static String riga(InputStream in) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        for (int x; (x = in.read()) >= 0; ) {
            if (x == '\n') { String s = new String(b.toByteArray(), StandardCharsets.ISO_8859_1); return s.endsWith("\r") ? s.substring(0, s.length() - 1) : s; }
            if (b.size() > 8000) throw new IOException("riga troppo lunga");
            b.write(x);
        }
        return null;
    }

    static String accetta(String k) {
        try { return base64(MessageDigest.getInstance("SHA-1").digest((k + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").getBytes(StandardCharsets.ISO_8859_1))); }
        catch (java.security.NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }

    static String base64(byte[] b) { // quello di Java manca sui telefoni più vecchi
        String s = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        StringBuilder r = new StringBuilder();
        for (int i = 0; i < b.length; i += 3) {
            int n = (b[i] & 255) << 16 | (i + 1 < b.length ? (b[i + 1] & 255) << 8 : 0) | (i + 2 < b.length ? b[i + 2] & 255 : 0);
            r.append(s.charAt(n >> 18)).append(s.charAt(n >> 12 & 63)).append(i + 1 < b.length ? s.charAt(n >> 6 & 63) : '=').append(i + 2 < b.length ? s.charAt(n & 63) : '=');
        }
        return r.toString();
    }
}
