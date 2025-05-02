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
            margin: 20px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
        }
        .info-item {
            margin-bottom: 10px;
        }
        .label {
            color: #666;
            font-size: 0.9em;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
        }
        th {
            background-color: #f5f5f5;
        }
        .status-badge {
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.8em;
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
        .status-critical {
            background-color: #dc3545;
            color: #fff;
        }
        .section {
            margin: 20px 0;
        }
        .section-title {
            font-size: 1.2em;
            font-weight: bold;
            margin-bottom: 10px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $result->test_name }}</h1>
        <p>{{ $result->lab_name }}</p>
    </div>

    <div class="info-grid">
        <div class="info-item">
            <span class="label">Patient Name:</span>
            <strong>{{ $patient->name }}</strong>
        </div>
        <div class="info-item">
            <span class="label">Patient ID:</span>
            <strong>P-{{ str_pad($patient->id, 5, '0', STR_PAD_LEFT) }}</strong>
        </div>
        <div class="info-item">
            <span class="label">Collection Date:</span>
            <strong>{{ $result->collection_date->format('F d, Y H:i') }}</strong>
        </div>
        <div class="info-item">
            <span class="label">Report Date:</span>
            <strong>{{ $result->report_date->format('F d, Y H:i') }}</strong>
        </div>
        <div class="info-item">
            <span class="label">Status:</span>
            <span class="status-badge status-{{ $result->status }}">
                {{ ucfirst($result->status) }}
            </span>
        </div>
        <div class="info-item">
            <span class="label">Doctor:</span>
            <strong>{{ $result->doctor_name }}</strong>
        </div>
    </div>

    <div class="section">
        <div class="section-title">Test Parameters</div>
        <table>
            <thead>
                <tr>
                    <th>Parameter</th>
                    <th>Result</th>
                    <th>Unit</th>
                    <th>Reference Range</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                @if($parameters)
                    @foreach($parameters as $param)
                        <tr>
                            <td>{{ $param->name }}</td>
                            <td><strong>{{ $param->value }}</strong></td>
                            <td>{{ $param->unit }}</td>
                            <td>{{ $param->reference_range }}</td>
                            <td>
                                <span class="status-badge status-{{ $param->status }}">
                                    {{ ucfirst($param->status) }}
                                </span>
                            </td>
                        </tr>
                    @endforeach
                @endif
            </tbody>
        </table>
    </div>

    @if($result->summary)
    <div class="section">
        <div class="section-title">Summary</div>
        <p>{{ $result->summary }}</p>
    </div>
    @endif

    @if($result->recommendations)
    <div class="section">
        <div class="section-title">Recommendations</div>
        <p>{{ $result->recommendations }}</p>
    </div>
    @endif

    @if($result->notes)
    <div class="section">
        <div class="section-title">Additional Notes</div>
        <p>{{ $result->notes }}</p>
    </div>
    @endif

    <div style="text-align: center; margin-top: 40px; font-size: 0.8em; color: #666;">
        This report was generated on {{ now()->format('F d, Y H:i') }}
    </div>
</body>
</html> 