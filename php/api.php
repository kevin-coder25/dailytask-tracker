<?php
// 1. Database Configuration
$host = "localhost";
$user = "root";
$pass = "";
$db   = "task_tracker";

// 2. Connect to MySQL
$conn = new mysqli($host, $user, $pass, $db);

// Check connection
if ($conn->connect_error) {
    die(json_encode(["success" => false, "error" => "Connection failed: " . $conn->connect_error]));
}

// 3. Set Headers for JSON response
header("Content-Type: application/json");

// 4. Determine the Action
$action = $_GET['action'] ?? '';
$data = json_decode(file_get_contents("php://input"), true);

switch ($action) {
    case 'signup':
        $hashed = password_hash($data['password'], PASSWORD_DEFAULT);
        $stmt = $conn->prepare("INSERT INTO users (name, username, phone, password) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("ssss", $data['name'], $data['username'], $data['phone'], $hashed);
        
        if ($stmt->execute()) {
            echo json_encode(["success" => true]);
        } else {
            echo json_encode(["success" => false, "error" => $stmt->error]);
        }
        break;

    case 'login':
        $stmt = $conn->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->bind_param("s", $data['username']);
        $stmt->execute();
        $user = $stmt->get_result()->fetch_assoc();

        if ($user && password_verify($data['password'], $user['password'])) {
            unset($user['password']); // Safety: remove password before sending to JS
            echo json_encode(["success" => true, "user" => $user]);
        } else {
            echo json_encode(["success" => false, "message" => "Invalid username or password"]);
        }
        break;

    case 'get_tasks':
        $userId = $_GET['userId'];
        $stmt = $conn->prepare("SELECT * FROM tasks WHERE user_id = ?");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $result = $stmt->get_result();
        echo json_encode($result->fetch_all(MYSQLI_ASSOC));
        break;

    case 'add_task':
        $stmt = $conn->prepare("INSERT INTO tasks (user_id, name) VALUES (?, ?)");
        $stmt->bind_param("is", $data['userId'], $data['name']);
        echo json_encode(["success" => $stmt->execute()]);
        break;

    case 'toggle_log':
        // Check if log exists
        $stmt = $conn->prepare("SELECT id FROM task_logs WHERE log_key = ?");
        $stmt->bind_param("s", $data['logKey']);
        $stmt->execute();
        $existing = $stmt->get_result()->fetch_assoc();

        if ($existing) {
            // If it exists, remove it (Uncheck)
            $del = $conn->prepare("DELETE FROM task_logs WHERE id = ?");
            $del->bind_param("i", $existing['id']);
            $del->execute();
        } else {
            // If it doesn't, add it (Check)
            $ins = $conn->prepare("INSERT INTO task_logs (user_id, task_id, log_key, log_date) VALUES (?, ?, ?, ?)");
            $ins->bind_param("iiss", $data['userId'], $data['taskId'], $data['logKey'], $data['logDate']);
            $ins->execute();
        }
        echo json_encode(["success" => true]);
        break;

    case 'get_logs':
        $userId = $_GET['userId'];
        $stmt = $conn->prepare("SELECT log_key FROM task_logs WHERE user_id = ?");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $result = $stmt->get_result();
        echo json_encode($result->fetch_all(MYSQLI_ASSOC));
        break;

    default:
        echo json_encode(["success" => false, "error" => "Unknown action"]);
        break;
}

$conn->close();
?>