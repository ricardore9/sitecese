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

if (!isset($data->email) || !isset($data->password)) {
    http_response_code(400);
    echo json_encode(["message" => "Dados incompletos."]);
    exit;
}

try {
    $query = "SELECT id, nome, email, senha, nivel, foto, xp_acumulado, nivel_espiritual, ofensiva_dias, total_dias_acesso FROM usuarios WHERE email = :email LIMIT 1";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(":email", $data->email);
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (password_verify($data->password, $row['senha'])) {
            // Login sucesso
            include_once 'auth.php';
            
            $user_data = [
                "id" => $row['id'],
                "nome" => $row['nome'],
                "email" => $row['email'],
                "nivel" => $row['nivel'], 
                "foto" => $row['foto'],
                "xp_acumulado" => intval($row['xp_acumulado'] ?? 0),
                "nivel_espiritual" => $row['nivel_espiritual'] ?? "Semente",
                "ofensiva_dias" => intval($row['ofensiva_dias'] ?? 0),
                "total_dias_acesso" => intval($row['total_dias_acesso'] ?? 0)
            ];
            
            $token = generate_token($user_data);

            echo json_encode([
                "message" => "Login realizado com sucesso.",
                "token" => $token,
                "user" => $user_data
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "Senha incorreta."]);
        }
    } else {
        http_response_code(401);
        echo json_encode(["message" => "Usuário não encontrado."]);
    }

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Erro no servidor.",
        "error" => $e->getMessage()
    ]);
}
?>
