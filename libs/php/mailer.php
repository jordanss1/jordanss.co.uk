<?php

use PHPMailer\PHPMailer\PHPMailer;

header('Content-Type: application/json');

require __DIR__ . '/assets/PHPMailer-7.5.0/src/Exception.php';
require __DIR__ . '/assets/PHPMailer-7.5.0/src/PHPMailer.php';
require __DIR__ . '/assets/PHPMailer-7.5.0/src/SMTP.php';

$data = json_decode(file_get_contents('php://input'), true);

if (json_last_error() !== JSON_ERROR_NONE || !is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'Form not valid - try again']);
    exit;
}

$name = $data['name'] ?? '';
$email = $data['email'] ?? '';
$message = $data['message'] ?? '';

if (!is_string($name) || !is_string($email) || !is_string($message)) {
    http_response_code(400);
    echo json_encode(['error' => 'Form not valid - try again']);
    exit;
}

$name = strip_tags(trim($name));
$email = strip_tags(trim($email));
$message = strip_tags(trim($message));

if (!strlen($name)) {
    http_response_code(400);
    echo json_encode(['error' => 'Enter a name']);
    exit;
}

if (strlen($name) > 100) {
    http_response_code(400);
    echo json_encode(['error' => 'Name is too long']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254) {
    http_response_code(400);
    echo json_encode(['error' => 'Enter a valid email']);
    exit;
}

if (!strlen($message)) {
    http_response_code(400);
    echo json_encode(['error' => 'Fill in the message field']);
    exit;
}

if (strlen($message) > 5000) {
    http_response_code(400);
    echo json_encode(['error' => 'Message is too long']);
    exit;
}

$env = static function (string $key): string {
    $value = $_ENV[$key] ?? getenv($key);
    return is_string($value) ? $value : '';
};

$smtpServer = $env('SMTP_SERVER');
$smtpUser = $env('SMTP_USER');
$smtpEmail = $env('SMTP_EMAIL');
$smtpPassword = $env('PASSWORD');

if ($smtpServer === '' || $smtpUser === '' || $smtpEmail === '' || $smtpPassword === '') {
    error_log('Contact form mail failed: missing SMTP configuration');
    http_response_code(500);
    echo json_encode(['error' => 'Message could not be sent: try again']);
    exit;
}

try {
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->CharSet = 'UTF-8';
    $mail->Host = $smtpServer;
    $mail->SMTPAuth = true;
    $mail->AuthType = 'LOGIN';
    $mail->Username = $smtpUser;
    $mail->Password = $smtpPassword;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;

    $mail->setFrom($smtpEmail);
    $mail->addAddress($smtpEmail);
    $mail->Subject = "Message on jordanss.co.uk from $email";
    $mail->Body = "Name: $name\nEmail: $email\n\n$message";

    $mail->send();

    http_response_code(200);
    echo json_encode(['data' => 'success']);
} catch (Throwable $e) {
    error_log('Contact form mail failed: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Message could not be sent: try again']);
}
