<?php
header("Content-Type: application/json");
include_once '../config.php';

$res = ["status" => "ok", "checks" => []];

try {
    if (!isset($conn)) {
        $res["status"] = "error";
        $res["message"] = "Connection not found";
    } else {
        $res["checks"]["db"] = "connected";
        
        // Check usuarios table
        $st = $conn->query("DESCRIBE usuarios");
        $res["checks"]["usuarios_cols"] = $st->fetchAll(PDO::FETCH_COLUMN);
        
        // Check pv_usuario_planos_ativos table
        $st2 = $conn->query("DESCRIBE pv_usuario_planos_ativos");
        $res["checks"]["planos_ativos_cols"] = $st2->fetchAll(PDO::FETCH_COLUMN);
        
        // Test the complex query
        $user_id = 1; // dummy
        $query = "SELECT pa.plano_id, pa.dia_atual, p.nome, p.dias_estimados 
                  FROM pv_usuario_planos_ativos pa 
                  JOIN pv_planos p ON p.id = pa.plano_id 
                  WHERE pa.usuario_id = ? 
                  AND (pa.status = 'ativo' OR pa.status IS NULL) 
                  ORDER BY (CASE WHEN pa.status = 'ativo' THEN 1 ELSE 2 END) ASC, pa.id DESC 
                  LIMIT 1";
        $st3 = $conn->prepare($query);
        $st3->execute([$user_id]);
        $res["checks"]["complex_query"] = "success";
    }
} catch (Exception $e) {
    $res["status"] = "error";
    $res["message"] = $e->getMessage();
}

echo json_encode($res);
