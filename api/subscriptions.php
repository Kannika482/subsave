<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config.php';

function reply($data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data);
    exit;
}
function body(): array {
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}
try {
    $pdo = db();
    $method = $_SERVER['REQUEST_METHOD'];
    $action = $_GET['action'] ?? 'list';

    if ($method === 'GET' && $action === 'list') {
        $stmt = $pdo->query('SELECT * FROM subscriptions ORDER BY renewal_date ASC, name ASC');
        reply(['success' => true, 'subscriptions' => $stmt->fetchAll()]);
    }

    if ($method === 'POST' && $action === 'create') {
        $d = body();
        $name = trim($d['name'] ?? '');
        $cost = filter_var($d['cost'] ?? null, FILTER_VALIDATE_FLOAT);
        $cycle = $d['cycle'] ?? 'monthly';
        $date = $d['renewal_date'] ?? '';
        $category = trim($d['category'] ?? 'Other');
        if ($name === '' || $cost === false || $cost <= 0 || !in_array($cycle, ['weekly','monthly','yearly'], true) || !$date) {
            reply(['success' => false, 'message' => 'Enter a valid name, cost, billing cycle and renewal date.'], 422);
        }
        $stmt = $pdo->prepare('INSERT INTO subscriptions (name,cost,cycle,renewal_date,category) VALUES (?,?,?,?,?)');
        $stmt->execute([$name, $cost, $cycle, $date, $category]);
        reply(['success' => true, 'id' => (int)$pdo->lastInsertId(), 'message' => 'Subscription added.'], 201);
    }

    if ($method === 'PUT' && $action === 'update') {
        $d = body();
        $id = (int)($d['id'] ?? 0);
        $name = trim($d['name'] ?? '');
        $cost = filter_var($d['cost'] ?? null, FILTER_VALIDATE_FLOAT);
        $cycle = $d['cycle'] ?? 'monthly';
        $date = $d['renewal_date'] ?? '';
        $category = trim($d['category'] ?? 'Other');
        if ($id < 1 || $name === '' || $cost === false || $cost <= 0 || !in_array($cycle, ['weekly','monthly','yearly'], true) || !$date) {
            reply(['success' => false, 'message' => 'Invalid subscription details.'], 422);
        }
        $stmt = $pdo->prepare('UPDATE subscriptions SET name=?,cost=?,cycle=?,renewal_date=?,category=? WHERE id=?');
        $stmt->execute([$name, $cost, $cycle, $date, $category, $id]);
        reply(['success' => true, 'message' => 'Subscription updated.']);
    }

    if ($method === 'POST' && $action === 'use') {
        $d = body(); $id = (int)($d['id'] ?? 0);
        $stmt = $pdo->prepare('UPDATE subscriptions SET uses_this_cycle = uses_this_cycle + 1 WHERE id=? AND active=1');
        $stmt->execute([$id]);
        if (!$stmt->rowCount()) reply(['success' => false, 'message' => 'Active subscription not found.'], 404);
        reply(['success' => true, 'message' => 'Usage recorded.']);
    }

    if ($method === 'POST' && $action === 'paid') {
        $d = body(); $id = (int)($d['id'] ?? 0);
        $stmt = $pdo->prepare('SELECT renewal_date, cycle FROM subscriptions WHERE id=? AND active=1');
        $stmt->execute([$id]); $s = $stmt->fetch();
        if (!$s) reply(['success' => false, 'message' => 'Subscription not found.'], 404);
        $date = new DateTime($s['renewal_date']);
        if ($s['cycle'] === 'weekly') $date->modify('+7 days');
        elseif ($s['cycle'] === 'monthly') $date->modify('+1 month');
        else $date->modify('+1 year');
        $stmt = $pdo->prepare('UPDATE subscriptions SET renewal_date=?, uses_this_cycle=0 WHERE id=?');
        $stmt->execute([$date->format('Y-m-d'), $id]);
        reply(['success' => true, 'message' => 'Payment marked and renewal advanced.']);
    }

    if ($method === 'POST' && $action === 'toggle') {
        $d = body(); $id = (int)($d['id'] ?? 0);
        $stmt = $pdo->prepare('UPDATE subscriptions SET active = IF(active=1,0,1) WHERE id=?');
        $stmt->execute([$id]);
        if (!$stmt->rowCount()) reply(['success' => false, 'message' => 'Subscription not found.'], 404);
        reply(['success' => true, 'message' => 'Subscription status changed.']);
    }

    if ($method === 'DELETE' && $action === 'delete') {
        $id = (int)($_GET['id'] ?? 0);
        $stmt = $pdo->prepare('DELETE FROM subscriptions WHERE id=?');
        $stmt->execute([$id]);
        reply(['success' => true, 'message' => 'Subscription deleted.']);
    }

    reply(['success' => false, 'message' => 'Unsupported request.'], 405);
} catch (PDOException $e) {
    reply(['success' => false, 'message' => 'Database error. Check that MySQL is running and db.sql has been imported.'], 500);
} catch (Throwable $e) {
    reply(['success' => false, 'message' => 'Server error: ' . $e->getMessage()], 500);
}
