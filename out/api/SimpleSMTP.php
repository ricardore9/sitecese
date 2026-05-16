<?php
class SimpleSMTP {
    private $host;
    private $port;
    private $username;
    private $password;
    private $conn;
    private $debug = false;

    public function __construct($host, $port, $username, $password) {
        $this->host = $host;
        $this->port = $port;
        $this->username = $username;
        $this->password = $password;
    }

    public function send($to, $subject, $body, $headers = []) {
        try {
            $this->connect();
            $this->auth();
            $this->sendMail($to, $subject, $body, $headers);
            $this->disconnect();
            return true;
        } catch (Exception $e) {
            if ($this->conn) $this->disconnect();
            error_log("SMTP Error: " . $e->getMessage());
            return false;
        }
    }

    private function connect() {
        $this->conn = fsockopen($this->host, $this->port, $errno, $errstr, 30);
        if (!$this->conn) {
            throw new Exception("Could not connect: $errstr ($errno)");
        }
        $this->getResponse(); // Banner

        $this->sendCommand("EHLO " . $_SERVER['SERVER_NAME']);
        
        if ($this->port == 587) {
            $this->sendCommand("STARTTLS");
            stream_socket_enable_crypto($this->conn, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
            $this->sendCommand("EHLO " . $_SERVER['SERVER_NAME']);
        }
    }

    private function auth() {
        $this->sendCommand("AUTH LOGIN");
        $this->sendCommand(base64_encode($this->username));
        $this->sendCommand(base64_encode($this->password));
    }

    private function sendMail($to, $subject, $body, $headers) {
        $this->sendCommand("MAIL FROM: <" . $this->username . ">");
        $this->sendCommand("RCPT TO: <" . $to . ">");
        $this->sendCommand("DATA");

        $header_str = "MIME-Version: 1.0\r\n";
        $header_str .= "Content-Type: text/plain; charset=UTF-8\r\n";
        $header_str .= "Subject: $subject\r\n";
        $header_str .= "To: $to\r\n";
        $header_str .= "From: " . $this->username . "\r\n";
        
        foreach ($headers as $k => $v) {
            $header_str .= "$k: $v\r\n";
        }

        $content = $header_str . "\r\n" . $body . "\r\n.";
        
        $this->sendCommand($content);
    }

    private function sendCommand($cmd) {
        fputs($this->conn, $cmd . "\r\n");
        $response = $this->getResponse();
        // Basic error checking (4xx or 5xx)
        if (substr($response, 0, 1) == '4' || substr($response, 0, 1) == '5') {
            throw new Exception("Command failed: $cmd. Response: $response");
        }
        return $response;
    }

    private function getResponse() {
        $response = "";
        while ($str = fgets($this->conn, 515)) {
            $response .= $str;
            if (substr($str, 3, 1) == " ") break;
        }
        return $response;
    }

    private function disconnect() {
        if (is_resource($this->conn)) {
            fputs($this->conn, "QUIT\r\n");
            fclose($this->conn);
        }
    }
}
?>
