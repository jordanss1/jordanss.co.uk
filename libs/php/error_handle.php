<?php

set_error_handler(function ($errno, $errstr, $errfile, $errline) {
    if (!(error_reporting() & $errno)) {
        return false;
    }

    error_log("PHP error [$errno]: $errstr in $errfile on line $errline");

    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json');
    }

    echo json_encode(['error' => 'Server Error']);
    exit();
});

set_exception_handler(function (Throwable $exception) {
    error_log('Unhandled exception: ' . $exception->getMessage());

    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json');
    }

    echo json_encode(['error' => 'Server Error']);
    exit();
});
