<?php
include_once 'config.php';
include_once 'auth.php';
$logged_user = verify_auth();

// Configuração
$target_dir = "../uploads/";
$allowed_types = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
$max_size = 5 * 1024 * 1024; // 5MB

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    
    if (!isset($_FILES['file'])) {
        echo json_encode(['status' => 'erro', 'mensagem' => 'Nenhum arquivo enviado via "file".']);
        exit;
    }

    $file_name = basename($_FILES["file"]["name"]);
    $file_size = $_FILES["file"]["size"];
    $file_tmp = $_FILES["file"]["tmp_name"];
    $file_ext = strtolower(pathinfo($file_name, PATHINFO_EXTENSION));

    // Validações
    if (!in_array($file_ext, $allowed_types)) {
        echo json_encode(['status' => 'erro', 'mensagem' => 'Apenas arquivos JPG, JPEG, PNG, GIF e WEBP são permitidos.']);
        exit;
    }

    if ($file_size > $max_size) {
        echo json_encode(['status' => 'erro', 'mensagem' => 'Arquivo muito grande. Máximo 5MB.']);
        exit;
    }

    // Nome único para evitar sobrescrita
    $new_file_name = uniqid() . '.' . $file_ext;
    $target_file = $target_dir . $new_file_name;

    // Tentar mover
    if (move_uploaded_file($file_tmp, $target_file)) {
        // Retorna o caminho público (considerando basePath /novo se necessário, mas aqui retornamos o relativo)
        // O frontend deve adicionar o domínio na frente se precisar
        $public_url = "uploads/" . $new_file_name;
        
        echo json_encode([
            'status' => 'sucesso', 
            'mensagem' => 'Upload realizado com sucesso!',
            'url' => $public_url
        ]);
    } else {
        echo json_encode(['status' => 'erro', 'mensagem' => 'Erro ao salvar o arquivo no servidor. Verifique as permissões da pasta uploads.']);
    }

} else {
    echo json_encode(['status' => 'erro', 'mensagem' => 'Método não permitido. Use POST.']);
}
?>
