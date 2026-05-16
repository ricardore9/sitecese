<?php
// Log detailed errors for debugging (safe for API)
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', 'php_errors.log');

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}


// Log detailed errors for debugging
ini_set('log_errors', 1);
ini_set('error_log', 'php_errors.log');

include_once 'config.php';

function logDebug($data) {
    file_put_contents('debug_log.txt', date('Y-m-d H:i:s') . " - " . print_r($data, true) . "\n", FILE_APPEND);
}

include_once 'auth.php';
// verify_auth() is called inside specific methods to allow public GET

/**
 * Generate a URL-friendly slug from a string
 */
function generateSlug($text) {
    // Replace non-letter or digits by -
    $text = preg_replace('~[^\pL\d]+~u', '-', $text);
    
    // Transliterate
    if (function_exists('iconv')) {
        $text = iconv('utf-8', 'us-ascii//TRANSLIT', $text);
    }
    
    // Remove unwanted characters
    $text = preg_replace('~[^-\w]+~', '', $text);
    
    // Trim
    $text = trim($text, '-');
    
    // Lowercase
    $text = strtolower($text);
    
    // Check if empty
    if (empty($text)) {
        return 'n-a';
    }
    
    return $text;
}

/**
 * Ensure slug is unique in the database
 */
function getUniqueSlug($conn, $slug, $excludeId = null) {
    $original_slug = $slug;
    $count = 1;
    while(true) {
        if ($excludeId) {
            $check = $conn->prepare("SELECT id FROM artigos WHERE slug = ? AND id != ?");
            $check->execute([$slug, $excludeId]);
        } else {
            $check = $conn->prepare("SELECT id FROM artigos WHERE slug = ?");
            $check->execute([$slug]);
        }
        
        if($check->rowCount() == 0) break;
        
        $slug = $original_slug . '-' . $count;
        $count++;
    }
    return $slug;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            try {
                // Select specific columns to alias imagem_capa as capa
                $query = "SELECT id, titulo, slug, autor, conteudo, data_publicacao, destaque, imagem_capa as capa, resumo FROM artigos WHERE id = :id";
                $stmt = $conn->prepare($query);
                $stmt->bindParam(":id", $id);
                $stmt->execute();
                $item = $stmt->fetch(PDO::FETCH_ASSOC);
                
                if ($item) {
                    echo json_encode($item);
                } else {
                    http_response_code(404);
                    echo json_encode(["message" => "Artigo não encontrado."]);
                }
            } catch(PDOException $e) {
                http_response_code(500);
                echo json_encode(["error" => $e->getMessage()]);
            }
        } else {
            // Optional: Filter by destaque or search term
            $where = [];
            $params = [];

            if (isset($_GET['destaque'])) {
                $where[] = "destaque = 1";
            }
            if (isset($_GET['busca']) && !empty($_GET['busca'])) {
                $where[] = "(titulo LIKE :busca OR resumo LIKE :busca OR conteudo LIKE :busca)";
                $params[':busca'] = "%" . $_GET['busca'] . "%";
            }

            $whereClause = count($where) > 0 ? "WHERE " . implode(" AND ", $where) : "";
            
            try {
                $query = "SELECT id, titulo, slug, autor, conteudo, data_publicacao, destaque, imagem_capa as capa, resumo FROM artigos $whereClause ORDER BY data_publicacao DESC";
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
        $input = file_get_contents("php://input");
        logDebug("POST Input: " . $input);
        $data = json_decode($input);
        
        if (!isset($data->titulo) || !isset($data->conteudo)) {
            logDebug("POST Error: Missing title or content");
            http_response_code(400);
            echo json_encode(["message" => "Dados incompletos."]);
            exit;
        }

        $slug = generateSlug($data->titulo);
        $slug = getUniqueSlug($conn, $slug);

        try {
            $query = "INSERT INTO artigos (titulo, slug, autor, conteudo, data_publicacao, destaque, imagem_capa, resumo) VALUES (:titulo, :slug, :autor, :conteudo, :data_publicacao, :destaque, :capa, :resumo)";
            $stmt = $conn->prepare($query);
            
            $stmt->bindParam(":titulo", $data->titulo);
            $stmt->bindParam(":slug", $slug);
            $stmt->bindParam(":autor", $data->autor);
            $stmt->bindParam(":conteudo", $data->conteudo);
            $stmt->bindParam(":data_publicacao", $data->data_publicacao);
            $stmt->bindParam(":destaque", $data->destaque, PDO::PARAM_BOOL);
            $stmt->bindParam(":capa", $data->capa); // API param 'capa' -> DB 'imagem_capa'
            $stmt->bindParam(":resumo", $data->resumo);
            
            if ($stmt->execute()) {
                http_response_code(201);
                echo json_encode(["message" => "Artigo criado com sucesso.", "id" => $conn->lastInsertId()]);
            } else {
                http_response_code(503);
                echo json_encode(["message" => "Não foi possível criar o artigo."]);
            }
        } catch(PDOException $e) {
            http_response_code(500);
            echo json_encode(["error" => "Database error: " . $e->getMessage()]);
        }
        break;

    case 'PUT':
        $logged_user = verify_auth();
        $input = file_get_contents("php://input");
        logDebug("PUT Input: " . $input);
        $data = json_decode($input);

        if (!isset($data->id) || !isset($data->titulo)) {
            logDebug("PUT Error: Missing ID or title");
            http_response_code(400);
            echo json_encode(["message" => "Dados incompletos."]);
            exit;
        }

        $slug = generateSlug($data->titulo);
        $slug = getUniqueSlug($conn, $slug, $data->id);

        try {
            $query = "UPDATE artigos SET titulo = :titulo, slug = :slug, autor = :autor, conteudo = :conteudo, data_publicacao = :data_publicacao, destaque = :destaque, imagem_capa = :capa, resumo = :resumo WHERE id = :id";
            $stmt = $conn->prepare($query);
            
            $stmt->bindParam(":titulo", $data->titulo);
            $stmt->bindParam(":slug", $slug);
            $stmt->bindParam(":autor", $data->autor);
            $stmt->bindParam(":conteudo", $data->conteudo);
            $stmt->bindParam(":data_publicacao", $data->data_publicacao);
            $stmt->bindParam(":destaque", $data->destaque, PDO::PARAM_BOOL);
            $stmt->bindParam(":capa", $data->capa);
            $stmt->bindParam(":resumo", $data->resumo);
            $stmt->bindParam(":id", $data->id);
            
            if ($stmt->execute()) {
                echo json_encode(["message" => "Artigo atualizado com sucesso."]);
            } else {
                http_response_code(503);
                echo json_encode(["message" => "Não foi possível atualizar."]);
            }
        } catch(PDOException $e) {
            http_response_code(500);
            echo json_encode(["error" => "Database error: " . $e->getMessage()]);
        }
        break;

    case 'DELETE':
        $logged_user = verify_auth();
        $id = isset($_GET['id']) ? $_GET['id'] : die();

        try {
            $query = "DELETE FROM artigos WHERE id = :id";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(":id", $id);
            
            if ($stmt->execute()) {
                echo json_encode(["message" => "Artigo excluído com sucesso."]);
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
