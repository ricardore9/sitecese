<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization"); // Ensure Authorization header is allowed
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include_once 'auth.php';
$logged_user = verify_auth();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_FILES['file'])) {
        $file = $_FILES['file'];
        $fileName = $file['name'];
        $fileTmpName = $file['tmp_name'];
        $fileSize = $file['size'];
        $fileError = $file['error'];
        $fileType = $file['type'];

        $fileExt = explode('.', $fileName);
        $fileActualExt = strtolower(end($fileExt));

        $allowed = array('jpg', 'jpeg', 'png', 'gif', 'webp');

        if (in_array($fileActualExt, $allowed)) {
            if ($fileError === 0) {
                if ($fileSize < 5000000) { // 5MB
                    $fileNameNew = uniqid('', true) . "." . $fileActualExt;
                    // Adjust path relative to this script.
                    // This script is in public/api/, uploads is in public/uploads/
                    $fileDestination = '../uploads/' . $fileNameNew;

                    if (move_uploaded_file($fileTmpName, $fileDestination)) {
                        echo json_encode([
                            "message" => "Upload realizado com sucesso.",
                            "url" => "uploads/" . $fileNameNew, // relative path for frontend
                            "fileName" => $fileNameNew
                        ]);
                    } else {
                        http_response_code(500);
                        echo json_encode(["message" => "Erro ao mover arquivo."]);
                    }
                } else {
                    http_response_code(400);
                    echo json_encode(["message" => "Arquivo muito grande (max 5MB)."]);
                }
            } else {
                http_response_code(500);
                echo json_encode(["message" => "Erro no upload: " . $fileError]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["message" => "Tipo de arquivo não permitido."]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Nenhum arquivo enviado."]);
    }
} else {
    http_response_code(405);
    echo json_encode(["message" => "Método não permitido."]);
}
?>
