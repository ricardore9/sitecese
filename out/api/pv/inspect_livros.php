<?php
header("Content-Type: text/plain");
include_once '../config.php';
try {
    $st = $conn->query("DESCRIBE livros");
    while($row = $st->fetch(PDO::FETCH_ASSOC)) {
        echo $row['Field'] . " (" . $row['Type'] . ")\n";
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
