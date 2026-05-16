<?php
// Enable CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Check Request Method
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $possible_paths = [
        __DIR__ . '/email_config.php',
        __DIR__ . '/../email/email_config.php',
        $_SERVER['DOCUMENT_ROOT'] . '/email/email_config.php'
    ];

    $config_loaded = false;
    foreach ($possible_paths as $path) {
        if (file_exists($path)) {
            require_once $path;
            $config_loaded = true;
            break;
        }
    }

    if (!$config_loaded) {
        handle_error("Erro de configuração interna (Email Config).");
        exit();
    }

    if (file_exists(__DIR__ . '/SimpleSMTP.php')) {
        require_once __DIR__ . '/SimpleSMTP.php';
    } else {
        handle_error("Erro interno (Biblioteca SMTP).");
        exit();
    }

    $input_type = 'json';
    $json = file_get_contents("php://input");
    $data = json_decode($json);

    if (!$data) {
        $data = (object) $_POST;
        $input_type = 'form';
    }

    if (
        !empty($data->name) &&
        !empty($data->contact) &&
        !empty($data->message)
    ) {
        $name = htmlspecialchars(strip_tags($data->name));
        $contact = htmlspecialchars(strip_tags($data->contact));
        $message_content = nl2br(htmlspecialchars(strip_tags($data->message)));
        $subject = !empty($data->subject) ? htmlspecialchars(strip_tags($data->subject)) : "Novo Contato do Site";
        $date = date('d/m/Y H:i');

        // Added Logo
        $logo_url = "https://igrejacese.com.br/novo/images/logo-cese.png"; // Standard logo for white background email

        $email_body = "
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset='UTF-8'>
            <title>$subject</title>
        </head>
        <body style='font-family: Arial, sans-serif; background-color: #f4f6f8; margin: 0; padding: 20px;'>
            <div style='max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);'>
                <!-- Header -->
                <div style='background-color: #0f3d46; padding: 30px; text-align: center;'>
                    <!-- Logo Here -->
                    <img src='https://igrejacese.com.br/novo/images/logo-cese-br.png' alt='Igreja CESE' style='max-height: 80px; display: block; margin: 0 auto 15px auto;'> 
                    <h1 style='color: #ffffff; margin: 0; font-size: 24px; font-weight: normal; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 15px;'>Nova Mensagem do Site</h1>
                </div>
                
                <!-- Body -->
                <div style='padding: 30px; color: #333333;'>
                    <p style='font-size: 16px; margin-bottom: 20px;'>Olá, Admin.</p>
                    <p style='font-size: 16px; margin-bottom: 30px;'>Você recebeu um novo contato através da página <strong>Quem é Jesus/Novo Site</strong>.</p>
                    
                    <div style='background-color: #f9fafb; border-left: 4px solid #c79f64; padding: 15px; margin-bottom: 20px;'>
                        <p style='margin: 0 0 10px 0;'><strong>Nome:</strong> <br> $name</p>
                        <p style='margin: 0 0 10px 0;'><strong>Contato:</strong> <br> <a href='mailto:$contact' style='color: #0f3d46;'>$contact</a></p>
                        <p style='margin: 0;'><strong>Data:</strong> <br> $date</p>
                    </div>
                    
                    <p style='font-size: 16px; font-weight: bold; margin-bottom: 10px;'>Mensagem:</p>
                    <div style='background-color: #ffffff; border: 1px solid #e5e7eb; padding: 15px; border-radius: 4px; color: #555555; white-space: pre-wrap;'>$message_content</div>
                </div>
                
                <!-- Footer -->
                <div style='background-color: #e5e7eb; padding: 15px; text-align: center; color: #6b7280; font-size: 12px;'>
                    <p style='margin: 0;'>Este e-mail foi enviado automaticamente pelo formulário do site da Igreja CESE.</p>
                </div>
            </div>
        </body>
        </html>
        ";

        if (!defined('SMTP_HOST') || !defined('SMTP_USER')) {
             handle_error("Configuração de e-mail incompleta.");
             exit();
        }

        try {
            $smtp = new SimpleSMTP(SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS);
            
            $headers = [
                'Reply-To' => $contact,
                'MIME-Version' => '1.0',
                'Content-type' => 'text/html; charset=UTF-8'
            ];

            $sent = $smtp->send(SMTP_USER, "[Site CESE] " . $subject, $email_body, $headers);

            if ($sent) {
                handle_success($input_type);
            } else {
                handle_error("Falha no servidor SMTP ao tentar enviar.", $input_type);
            }
        } catch (Exception $e) {
             handle_error("Exceção SMTP: " . $e->getMessage(), $input_type);
        }
    } else {
        handle_error("Preencha todos os campos obrigatórios.", $input_type);
    }
} else {
    http_response_code(405);
    echo "Método não permitido.";
}

function handle_success($type) {
    if ($type === 'json') {
        http_response_code(200);
        header("Content-Type: application/json; charset=UTF-8");
        echo json_encode(array("message" => "Mensagem enviada com sucesso.", "status" => "success"));
    } else {
        // Redirection with correct BasePath and TrailingSlash
        header("Location: /novo/jesus/?status=success");
        exit();
    }
}

function handle_error($msg, $type = 'json') {
    if ($type === 'json') {
        http_response_code(500); 
        header("Content-Type: application/json; charset=UTF-8");
        echo json_encode(array("message" => $msg, "status" => "error"));
    } else {
        header("Location: /novo/jesus/?status=error&msg=" . urlencode($msg));
        exit();
    }
}
?>
