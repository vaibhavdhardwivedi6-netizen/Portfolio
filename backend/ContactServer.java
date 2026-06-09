
import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;

import javax.mail.*;
import javax.mail.internet.*;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.Properties;
import java.util.stream.Collectors;

public class ContactServer {

    // ==========================================
    // EMAIL CONFIGURATION
    // ==========================================
    private static final String SMTP_HOST = "smtp.gmail.com";
    private static final String SMTP_PORT = "587";
    
    // Your actual email address
    private static final String EMAIL_USERNAME = "vaibhavdhardwivedi6@gmail.com";
    
    // Note: Removed spaces from the App Password for better compatibility
    private static final String EMAIL_PASSWORD = "xgaicoznvdgldaxo"; 
    
    private static final String TARGET_EMAIL = "vaibhavdhardwivedi6@gmail.com";
    // ==========================================

    public static void main(String[] args) throws IOException {
        int port = 8080;
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);

        System.out.println("--------------------------------------------------");
        System.out.println("🚀 Starting Vaibhav.Tech Contact Server");
        System.out.println("📍 Endpoint: http://localhost:" + port + "/api/contact");
        System.out.println("--------------------------------------------------");

        server.createContext("/api/contact", new ContactHandler());
        server.setExecutor(null); 
        server.start();
    }

    static class ContactHandler implements HttpHandler {

        @Override
        public void handle(HttpExchange exchange) throws IOException {
            // CORS Headers
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "POST, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                try {
                    // Robust way to read Request Body
                    InputStream stream = exchange.getRequestBody();
                    String body = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8))
                            .lines().collect(Collectors.joining("\n"));

                    System.out.println("\n📩 Received new contact request...");
                    
                    // Parse form-data
                    Map<String, String> formData = parseFormData(body);

                    String name = formData.getOrDefault("name", "Unknown");
                    String email = formData.getOrDefault("email", "Unknown");
                    String phone = formData.getOrDefault("phone", "Unknown");
                    String message = formData.getOrDefault("message", "No message");

                    System.out.println("   From: " + name + " (" + email + ")");

                    // Send Email
                    sendEmail(name, email, phone, message);

                    // Send Success Response
                    String response = "{\"status\":\"success\", \"message\":\"Message sent successfully!\"}";
                    byte[] responseBytes = response.getBytes(StandardCharsets.UTF_8);
                    
                    exchange.getResponseHeaders().add("Content-Type", "application/json");
                    exchange.sendResponseHeaders(200, responseBytes.length);
                    OutputStream os = exchange.getResponseBody();
                    os.write(responseBytes);
                    os.close();

                    System.out.println("✅ Email sent successfully to " + TARGET_EMAIL);

                } catch (Exception e) {
                    System.err.println("❌ Error processing request: " + e.getMessage());
                    e.printStackTrace();
                    
                    String errorMsg = e.getMessage() != null ? e.getMessage() : "Internal Server Error";
                    String response = "{\"status\":\"error\", \"message\":\"" + errorMsg.replace("\"", "'") + "\"}";
                    byte[] responseBytes = response.getBytes(StandardCharsets.UTF_8);
                    
                    exchange.getResponseHeaders().add("Content-Type", "application/json");
                    exchange.sendResponseHeaders(500, responseBytes.length);
                    OutputStream os = exchange.getResponseBody();
                    os.write(responseBytes);
                    os.close();
                }
            } else {
                exchange.sendResponseHeaders(405, -1); 
            }
        }

        private Map<String, String> parseFormData(String formData) throws Exception {
            Map<String, String> map = new HashMap<>();
            if (formData == null || formData.isEmpty()) return map;
            
            String[] pairs = formData.split("&");
            for (String pair : pairs) {
                int idx = pair.indexOf("=");
                if (idx > 0) {
                    String key = URLDecoder.decode(pair.substring(0, idx), StandardCharsets.UTF_8.name());
                    String value = URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8.name());
                    map.put(key, value);
                }
            }
            return map;
        }

        private void sendEmail(String name, String fromEmail, String phone, String userMessage) throws MessagingException {
            Properties prop = new Properties();
            prop.put("mail.smtp.host", SMTP_HOST);
            prop.put("mail.smtp.port", SMTP_PORT);
            prop.put("mail.smtp.auth", "true");
            prop.put("mail.smtp.starttls.enable", "true");
            
            // CRITICAL: Added for Gmail compatibility
            prop.put("mail.smtp.ssl.protocols", "TLSv1.2");
            prop.put("mail.smtp.ssl.trust", SMTP_HOST);
            
            // Helpful for debugging - you will see the SMTP conversation in the terminal
            prop.put("mail.debug", "true");

            Session session = Session.getInstance(prop, new Authenticator() {
                @Override
                protected PasswordAuthentication getPasswordAuthentication() {
                    return new PasswordAuthentication(EMAIL_USERNAME, EMAIL_PASSWORD);
                }
            });

            Message message = new MimeMessage(session);
            message.setFrom(new InternetAddress(EMAIL_USERNAME));
            message.setRecipients(Message.RecipientType.TO, InternetAddress.parse(TARGET_EMAIL));
            message.setSubject("New Portfolio Contact from: " + name);

            String emailContent = "<h3>You have a new message from your portfolio website!</h3>"
                    + "<p><strong>Name: </strong>" + name + "</p>"
                    + "<p><strong>Email: </strong>" + fromEmail + "</p>"
                    + "<p><strong>Phone: </strong>" + phone + "</p>"
                    + "<p><strong>Message: </strong><br>" + userMessage + "</p>";

            message.setContent(emailContent, "text/html; charset=utf-8");

            Transport.send(message);
        }
    }
}
