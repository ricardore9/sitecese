<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include_once '../config.php';
include_once '../auth.php';

// Protege a rota: só membros logados com Bearer Token podem acessar a Bíblia
$user = verify_auth();

$action = isset($_GET['action']) ? $_GET['action'] : '';

try {
    if ($action === 'livros') {
        // Retorna todos os livros, ou filtra por testamento (1 = VT, 2 = NT)
        $testamento = isset($_GET['testamento']) ? (int)$_GET['testamento'] : null;
        $sql = "SELECT liv_id as id, liv_nome as nome, liv_tes_id as testamento FROM livros";
        
        if ($testamento) {
            $sql .= " WHERE liv_tes_id = :tes";
            $stmt = $conn->prepare($sql);
            $stmt->bindParam(':tes', $testamento);
        } else {
            $stmt = $conn->prepare($sql);
        }
        
        $stmt->execute();
        $livros = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["livros" => $livros]);
        
    } elseif ($action === 'capitulos') {
        // Informa quantos capítulos o livro tem (maior ver_capitulo encontrado)
        $livro_id = isset($_GET['livro']) ? (int)$_GET['livro'] : 1;
        
        $stmt = $conn->prepare("SELECT MAX(ver_capitulo) as total_capitulos FROM versiculos WHERE ver_liv_id = :livro");
        $stmt->bindParam(':livro', $livro_id);
        $stmt->execute();
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode(["total_capitulos" => $result['total_capitulos']]);
        
    } elseif ($action === 'versiculos') {
        // Puxa todos os versículos de um capítulo específico
        $livro = isset($_GET['livro']) ? (int)$_GET['livro'] : 1;
        $capitulo = isset($_GET['capitulo']) ? (int)$_GET['capitulo'] : 1;
        $versao = isset($_GET['versao']) ? (int)$_GET['versao'] : 9; // 9 = NVI-PT (frequentemente o padrão)

        $stmt = $conn->prepare("
            SELECT ver_vrs_id as versao, ver_versiculo as versiculo, ver_texto as texto 
            FROM versiculos 
            WHERE ver_liv_id = :livro AND ver_capitulo = :capitulo AND ver_vrs_id = :versao
            ORDER BY ver_versiculo ASC
        ");
        $stmt->bindParam(':livro', $livro);
        $stmt->bindParam(':capitulo', $capitulo);
        $stmt->bindParam(':versao', $versao);
        $stmt->execute();
        $versiculos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode(["versiculos" => $versiculos]);
        
    } elseif ($action === 'versoes') {
        // Lista as versões disponíveis (ACF, NVI, etc)
        $stmt = $conn->prepare("SELECT vrs_id as id, vrs_nome as nome FROM versoes");
        $stmt->execute();
        $versoes = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["versoes" => $versoes]);
        
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Ação não especificada. Use ?action=livros|capitulos|versiculos|versoes"]);
    }
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(["message" => "Erro no servidor ao acessar banco da Bíblia.", "error" => $e->getMessage()]);
}
?>
