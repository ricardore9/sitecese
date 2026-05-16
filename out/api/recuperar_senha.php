<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include_once 'config.php';

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->email)) {
    http_response_code(400);
    echo json_encode(["message" => "E-mail não fornecido."]);
    exit;
}

try {
    // Verifica se o usuário existe
    $query = "SELECT id, nome, email FROM usuarios WHERE email = :email LIMIT 1";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(":email", $data->email);
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Gera senha aleatória
        $nova_senha = "Cese@" . rand(1000, 9999);
        $senha_hash = password_hash($nova_senha, PASSWORD_DEFAULT);
        
        // Atualiza a senha no banco
        $updateQuery = "UPDATE usuarios SET senha = :senha WHERE id = :id";
        $updateStmt = $conn->prepare($updateQuery);
        $updateStmt->bindParam(":senha", $senha_hash);
        $updateStmt->bindParam(":id", $row['id']);
        
        if ($updateStmt->execute()) {
            // Envia e-mail
            $to = $row['email'];
            $subject = "Recuperação de Senha - Igreja CESE";
            
            $message = "Olá " . $row['nome'] . ",\n\n";
            $message .= "Uma nova senha foi gerada para você acessar o Painel Administrativo.\n\n";
            $message .= "Sua nova senha é: " . $nova_senha . "\n\n";
            $message .= "Recomendamos que você altere essa senha no seu Perfil assim que fizer o login.\n\n";
            $message .= "Atenciosamente,\nEquipe CESE";
            
            $headers = "From: nao-responda@igrejacese.com.br\r\n";
            $headers .= "Reply-To: contato@igrejacese.com.br\r\n";
            $headers .= "X-Mailer: PHP/" . phpversion();
            
            // Tenta enviar o e-mail (vai falhar no localhost, mas ok para produção)
            @mail($to, $subject, $message, $headers);
            
            echo json_encode([
                "message" => "Instruções e nova senha enviadas para o seu e-mail.",
                // REMOVE ESTA LINHA EM PRODUÇÃO (apenas para testes locais)
                "debug_nova_senha" => $nova_senha
            ]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Erro ao atualizar a senha no banco de dados."]);
        }
    } else {
        // Por segurança, retorna 200 mesmo se não achar o e-mail (evita enumeração de usuários)
        echo json_encode(["message" => "Se o e-mail existir no nosso sistema, as instruções foram enviadas."]);
    }

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Erro no servidor.",
        "error" => $e->getMessage()
    ]);
}
?>
