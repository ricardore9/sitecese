<?php
include_once 'config.php';

if ($conn) {
    echo json_encode(["status" => "success", "message" => "Database connected successfully!"]);
} else {
    echo json_encode(["status" => "error", "message" => "Failed to connect to database."]);
}
?>
