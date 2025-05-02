<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Test Result Report</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
        }
        .result-info {
            margin-bottom: 20px;
        }
        .result-info table {
            width: 100%;
            border-collapse: collapse;
        }
        .result-info td {
            padding: 8px;
            border: 1px solid #ddd;
        }
        .result-info td:first-child {
            font-weight: bold;
            width: 200px;
            background-color: #f9f9f9;
        }
        .status {
            display: inline-block;
            padding: 5px 10px;
            border-radius: 4px;
            font-weight: bold;
        }
        .status-normal {
            background-color: #d4edda;
            color: #155724;
        }
        .status-abnormal {
            background-color: #f8d7da;
            color: #721c24;
        }
        .footer {
            margin-top: 50px;
            text-align: center;
            font-size: 12px;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Medical Test Result Report</h1>
    </div>

    <div class="result-info">
        <table>
            <tr>
                <td>Test Name</td>
                <td>{{ $result->test_name }}</td>
            </tr>
            <tr>
                <td>Laboratory</td>
                <td>{{ $result->lab_name }}</td>
            </tr>
            <tr>
                <td>Date</td>
                <td>{{ $result->date->format('F d, Y') }}</td>
            </tr>
            <tr>
                <td>Status</td>
                <td>
                    <span class="status {{ $result->status === 'normal' ? 'status-normal' : 'status-abnormal' }}">
                        {{ ucfirst($result->status) }}
                    </span>
                </td>
            </tr>
            <tr>
                <td>Referring Doctor</td>
                <td>{{ $result->doctor }}</td>
            </tr>
            <tr>
                <td>Patient Name</td>
                <td>{{ $result->patient->name }}</td>
            </tr>
        </table>
    </div>

    <div class="footer">
        <p>This report was generated on {{ now()->format('F d, Y') }}</p>
        <p>This is an official medical test result document from {{ $result->lab_name }}</p>
    </div>
</body>
</html> 