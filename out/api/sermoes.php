<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
include_once 'config.php';

try {
    // Query para buscar sermões ordenados por data (mais recente primeiro)
    // Limite de 50 para não sobrecarregar
    $query = "SELECT id, titulo, pregador, data_culto, link_video FROM sermoes ORDER BY data_culto DESC LIMIT 50";
    $stmt = $conn->prepare($query);
    $stmt->execute();
    
    $sermoes = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Formatar dados se necessário (ex: URL completa da imagem)
    // Aqui retornamos o JSON puro
    echo json_encode($sermoes);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Erro ao buscar sermões.",
        "error" => $e->getMessage()
    ]);
}
?>
