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

// 4. Server-side session: the signed-in user comes from here, never from the request
session_start();

function require_user() {
    if (empty($_SESSION['user_id'])) {
        http_response_code(401);
        echo json_encode(["success" => false, "error" => "Not signed in"]);
        exit;
    }
    return (int) $_SESSION['user_id'];
}

// 5. Determine the Action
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
            session_regenerate_id(true);
            $_SESSION['user_id'] = (int) $user['id'];
            echo json_encode(["success" => true, "user" => $user]);
        } else {
            echo json_encode(["success" => false, "message" => "Invalid username or password"]);
        }
        break;

    case 'logout':
        $_SESSION = [];
        session_destroy();
        echo json_encode(["success" => true]);
        break;

    case 'get_tasks':
        $userId = require_user();
        $stmt = $conn->prepare("SELECT * FROM tasks WHERE user_id = ?");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $result = $stmt->get_result();
        echo json_encode($result->fetch_all(MYSQLI_ASSOC));
        break;

    case 'add_task':
        $userId = require_user();
        $stmt = $conn->prepare("INSERT INTO tasks (user_id, name) VALUES (?, ?)");
        $stmt->bind_param("is", $userId, $data['name']);
        echo json_encode(["success" => $stmt->execute()]);
        break;

    case 'toggle_log':
        $userId = require_user();
        $taskId = (int) ($data['taskId'] ?? 0);
        $logDate = (string) ($data['logDate'] ?? '');

        // The task must belong to the signed-in user
        $own = $conn->prepare("SELECT id FROM tasks WHERE id = ? AND user_id = ?");
        $own->bind_param("ii", $taskId, $userId);
        $own->execute();
        if (!$own->get_result()->fetch_assoc()) {
            http_response_code(403);
            echo json_encode(["success" => false, "error" => "Task not found"]);
            break;
        }

        // Validate the date (Y-M-D, as built in js/app.js) and build the key on the server
        if (!preg_match('/^(\d{4})-(\d{1,2})-(\d{1,2})$/', $logDate, $m) || !checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
            http_response_code(400);
            echo json_encode(["success" => false, "error" => "Invalid date"]);
            break;
        }
        $logKey = $logDate . '-' . $taskId;

        // Check if log exists
        $stmt = $conn->prepare("SELECT id FROM task_logs WHERE log_key = ? AND user_id = ?");
        $stmt->bind_param("si", $logKey, $userId);
        $stmt->execute();
        $existing = $stmt->get_result()->fetch_assoc();

        if ($existing) {
            // If it exists, remove it (Uncheck)
            $del = $conn->prepare("DELETE FROM task_logs WHERE id = ? AND user_id = ?");
            $del->bind_param("ii", $existing['id'], $userId);
            $del->execute();
        } else {
            // If it doesn't, add it (Check)
            $ins = $conn->prepare("INSERT INTO task_logs (user_id, task_id, log_key, log_date) VALUES (?, ?, ?, ?)");
            $ins->bind_param("iiss", $userId, $taskId, $logKey, $logDate);
            $ins->execute();
        }
        echo json_encode(["success" => true]);
        break;

    case 'get_logs':
        $userId = require_user();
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