<?php
header("Content-Type: application/json");
include_once '../config.php';
include_once '../auth.php';

try {
    $user = verify_auth();
    $user_id = $user['id'];
    
    $res = ["user_id" => $user_id, "plans" => []];
    
    $st = $conn->prepare("SELECT * FROM pv_usuario_planos_ativos WHERE usuario_id = ?");
    $st->execute([$user_id]);
    $res["plans"] = $st->fetchAll(PDO::FETCH_ASSOC);
    
    $st2 = $conn->prepare("SELECT * FROM pv_planos");
    $st2->execute();
    $res["all_available_plans"] = $st2->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($res);
} catch (Exception $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
