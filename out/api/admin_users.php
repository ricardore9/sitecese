<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include_once 'auth.php';
$logged_user = verify_auth();

include_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

function get_id() {
    return isset($_GET['id']) ? $_GET['id'] : null;
}

function validatePassword($pass, $name) {
    if (strlen($pass) < 6) return 'A senha deve ter pelo menos 6 caracteres.';
    
    // Check sequential
    $isSequential = true;
    $isReverseSequential = true;
    $isRepeating = true;
    for ($i = 0; $i < strlen($pass) - 1; $i++) {
        if (intval($pass[$i+1]) !== intval($pass[$i]) + 1) $isSequential = false;
        if (intval($pass[$i+1]) !== intval($pass[$i]) - 1) $isReverseSequential = false;
        if ($pass[$i+1] !== $pass[$i]) $isRepeating = false;
    }
    if (($isSequential || $isReverseSequential || $isRepeating) && ctype_digit($pass)) {
        return 'A senha não pode ser uma sequência simples de números.';
    }

    if ($name && stripos($pass, explode(' ', $name)[0]) !== false) {
        return 'A senha não pode conter parte do seu nome.';
    }

    return null;
}

// Access Control
if (($method === 'POST' || $method === 'DELETE') && $logged_user['nivel'] !== 'master') {
    http_response_code(403);
    echo json_encode(["message" => "Acesso negado. Apenas Master pode criar ou excluir usuários."]);
    exit;
}

try {
    if ($method === 'GET') {
        $id = get_id();
        if ($id) {
            // Busca usuário com dados do Palavra Viva
            $stmt = $conn->prepare("
                SELECT u.id, u.nome, u.email, u.nivel, u.foto, u.xp_acumulado, u.ofensiva_dias, u.nivel_espiritual,
                (SELECT SUM(versiculos_lidos) FROM pv_usuario_leituras WHERE usuario_id = u.id) as total_versiculos
                FROM usuarios u 
                WHERE u.id = :id
            ");
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($user) {
                echo json_encode($user);
            } else {
                http_response_code(404);
                echo json_encode(["message" => "Usuário não encontrado."]);
            }
        } else {
            // Lista todos os usuários
            $stmt = $conn->query("SELECT id, nome, email, nivel, foto, xp_acumulado FROM usuarios ORDER BY nome ASC");
            $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($users);
        }
    }
    elseif ($method === 'POST') {
        $data = json_decode(file_get_contents("php://input"));
        
        if (!isset($data->nome) || !isset($data->email) || !isset($data->senha)) {
            http_response_code(400);
            echo json_encode(["message" => "Dados incompletos."]);
            exit;
        }

        $passError = validatePassword($data->senha, $data->nome);
        if ($passError) {
            http_response_code(400);
            echo json_encode(["message" => $passError]);
            exit;
        }

        $check = $conn->prepare("SELECT id FROM usuarios WHERE email = :email");
        $check->execute([':email' => $data->email]);
        if($check->rowCount() > 0){
             http_response_code(409);
             echo json_encode(["message" => "Email já cadastrado."]);
             exit;
        }

        $query = "INSERT INTO usuarios (nome, email, senha, nivel, foto) VALUES (:nome, :email, :senha, :nivel, :foto)";
        $stmt = $conn->prepare($query);
        
        $hash = password_hash($data->senha, PASSWORD_DEFAULT);
        $nivel = isset($data->nivel) ? $data->nivel : 'pastor';
        $foto = isset($data->foto) ? $data->foto : null;

        $stmt->bindParam(":nome", $data->nome);
        $stmt->bindParam(":email", $data->email);
        $stmt->bindParam(":senha", $hash);
        $stmt->bindParam(":nivel", $nivel);
        $stmt->bindParam(":foto", $foto);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(["message" => "Usuário criado com sucesso."]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Erro ao criar usuário."]);
        }
    }
    elseif ($method === 'PUT') {
        $data = json_decode(file_get_contents("php://input"));
        
        if (!isset($data->id)) {
            http_response_code(400);
            echo json_encode(["message" => "ID necessário."]);
            exit;
        }

        // Restrição para não-masters
        if ($logged_user['nivel'] !== 'master') {
            if ($data->id != $logged_user['id']) {
                http_response_code(403);
                echo json_encode(["message" => "Acesso negado. Você só pode editar seu próprio perfil."]);
                exit;
            }
            // Impede alteração de nível e stats
            unset($data->nivel);
            unset($data->xp_acumulado);
            unset($data->nivel_espiritual);
        }

        $fields = [];
        $params = [':id' => $data->id];

        if (isset($data->nome)) { $fields[] = "nome = :nome"; $params[':nome'] = $data->nome; }
        if (isset($data->email)) { $fields[] = "email = :email"; $params[':email'] = $data->email; }
        if (isset($data->nivel)) { $fields[] = "nivel = :nivel"; $params[':nivel'] = $data->nivel; }
        if (isset($data->foto)) { $fields[] = "foto = :foto"; $params[':foto'] = $data->foto; }
        // Permitir editar XP e Nível pelo admin
        if (isset($data->xp_acumulado)) { $fields[] = "xp_acumulado = :xp"; $params[':xp'] = $data->xp_acumulado; }
        if (isset($data->nivel_espiritual)) { $fields[] = "nivel_espiritual = :nesp"; $params[':nesp'] = $data->nivel_espiritual; }

        if (isset($data->senha) && !empty($data->senha)) { 
            $passError = validatePassword($data->senha, isset($data->nome) ? $data->nome : $logged_user['nome']);
            if ($passError) {
                http_response_code(400);
                echo json_encode(["message" => $passError]);
                exit;
            }
            $fields[] = "senha = :senha"; 
            $params[':senha'] = password_hash($data->senha, PASSWORD_DEFAULT); 
        }

        if (empty($fields)) {
            echo json_encode(["message" => "Nada para atualizar."]);
            exit;
        }

        $query = "UPDATE usuarios SET " . implode(", ", $fields) . " WHERE id = :id";
        $stmt = $conn->prepare($query);

        if ($stmt->execute($params)) {
            echo json_encode(["message" => "Usuário atualizado."]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Erro ao atualizar."]);
        }
    }
    elseif ($method === 'DELETE') {
        $id = get_id();
        if (!$id) {
            http_response_code(400);
            echo json_encode(["message" => "ID necessário."]);
            exit;
        }
        
        $stmt = $conn->prepare("DELETE FROM usuarios WHERE id = :id");
        $stmt->bindParam(":id", $id);

        if ($stmt->execute()) {
            echo json_encode(["message" => "Usuário excluído."]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Erro ao excluir."]);
        }
    }

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
