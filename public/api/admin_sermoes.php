<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include_once 'config.php';

include_once 'auth.php';
// verify_auth() is called inside specific methods to allow public GET

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Buscar um único vídeo
            $id = $_GET['id'];
            try {
                $query = "SELECT * FROM sermoes WHERE id = :id";
                $stmt = $conn->prepare($query);
                $stmt->bindParam(":id", $id);
                $stmt->execute();
                $item = $stmt->fetch(PDO::FETCH_ASSOC);
                
                if ($item) {
                    echo json_encode($item);
                } else {
                    http_response_code(404);
                    echo json_encode(["message" => "Vídeo não encontrado."]);
                }
            } catch(PDOException $e) {
                http_response_code(500);
                echo json_encode(["error" => $e->getMessage()]);
            }
        } else {
            // Listar todos com suporte a busca opcional
            $whereClause = "";
            $params = [];

            if (isset($_GET['busca']) && !empty($_GET['busca'])) {
                $whereClause = "WHERE titulo LIKE :busca OR pregador LIKE :busca";
                $params[':busca'] = "%" . $_GET['busca'] . "%";
            }

            try {
                $query = "SELECT * FROM sermoes $whereClause ORDER BY data_culto DESC";
                $stmt = $conn->prepare($query);
                
                foreach ($params as $key => &$val) {
                    $stmt->bindParam($key, $val);
                }
                
                $stmt->execute();
                echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
            } catch(PDOException $e) {
                http_response_code(500);
                echo json_encode(["error" => $e->getMessage()]);
            }
        }
        break;

    case 'POST':
        $logged_user = verify_auth();
        $data = json_decode(file_get_contents("php://input"));
        
        if (!isset($data->titulo) || !isset($data->link_video)) {
            http_response_code(400);
            echo json_encode(["message" => "Dados incompletos."]);
            exit;
        }

        try {
            $query = "INSERT INTO sermoes (titulo, pregador, link_video, data_culto) VALUES (:titulo, :pregador, :link_video, :data_culto)";
            $stmt = $conn->prepare($query);
            
            $stmt->bindParam(":titulo", $data->titulo);
            $stmt->bindParam(":pregador", $data->pregador);
            $stmt->bindParam(":link_video", $data->link_video);
            $stmt->bindParam(":data_culto", $data->data_culto);
            
            if ($stmt->execute()) {
                http_response_code(201);
                echo json_encode(["message" => "Vídeo criado com sucesso.", "id" => $conn->lastInsertId()]);
            } else {
                http_response_code(503);
                echo json_encode(["message" => "Não foi possível criar o vídeo."]);
            }
        } catch(PDOException $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
        break;

    case 'PUT':
        $logged_user = verify_auth();
        $data = json_decode(file_get_contents("php://input"));

        if (!isset($data->id) || !isset($data->titulo) || !isset($data->link_video)) {
            http_response_code(400);
            echo json_encode(["message" => "Dados incompletos."]);
            exit;
        }

        try {
            $query = "UPDATE sermoes SET titulo = :titulo, pregador = :pregador, link_video = :link_video, data_culto = :data_culto WHERE id = :id";
            $stmt = $conn->prepare($query);
            
            $stmt->bindParam(":titulo", $data->titulo);
            $stmt->bindParam(":pregador", $data->pregador);
            $stmt->bindParam(":link_video", $data->link_video);
            $stmt->bindParam(":data_culto", $data->data_culto);
            $stmt->bindParam(":id", $data->id);
            
            if ($stmt->execute()) {
                echo json_encode(["message" => "Vídeo atualizado com sucesso."]);
            } else {
                http_response_code(503);
                echo json_encode(["message" => "Não foi possível atualizar."]);
            }
        } catch(PDOException $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
        break;

    case 'DELETE':
        $logged_user = verify_auth();
        $id = isset($_GET['id']) ? $_GET['id'] : die();

        try {
            $query = "DELETE FROM sermoes WHERE id = :id";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(":id", $id);
            
            if ($stmt->execute()) {
                echo json_encode(["message" => "Vídeo excluído com sucesso."]);
            } else {
                http_response_code(503);
                echo json_encode(["message" => "Não foi possível excluir."]);
            }
        } catch(PDOException $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
        break;
}
?>
