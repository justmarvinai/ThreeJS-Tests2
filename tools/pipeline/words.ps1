# Which of the known sentences is spoken in each recording? Uses the recognizer that is part of Windows: offline, costs nothing. Used by build-audio.mjs
# One line of output per file: name, confidence, sentence (tab separated)
param([string]$linesFile, [string]$dir)
Add-Type -AssemblyName System.Speech
$lines = Get-Content -Encoding UTF8 $linesFile | Where-Object { $_.Trim() } | Select-Object -Unique
$r = New-Object System.Speech.Recognition.SpeechRecognitionEngine([System.Globalization.CultureInfo]::GetCultureInfo('en-US'))
$c = New-Object System.Speech.Recognition.Choices; foreach ($l in $lines) { $c.Add($l) }
$b = New-Object System.Speech.Recognition.GrammarBuilder($c); $b.Culture = $r.RecognizerInfo.Culture
$r.LoadGrammar((New-Object System.Speech.Recognition.Grammar($b))); $r.EndSilenceTimeout = [TimeSpan]::FromMilliseconds(700); $r.EndSilenceTimeoutAmbiguous = [TimeSpan]::FromMilliseconds(900); $r.BabbleTimeout = [TimeSpan]::Zero
$inv = [System.Globalization.CultureInfo]::InvariantCulture
foreach ($f in Get-ChildItem $dir -Filter *.16.wav) { $r.SetInputToWaveFile($f.FullName); $best = $null; for ($i = 0; $i -lt 4; $i++) { try { $x = $r.Recognize() } catch { break }; if ($x -and (!$best -or $x.Confidence -gt $best.Confidence)) { $best = $x } }
  $r.SetInputToNull(); if ($best) { "{0}`t{1}`t{2}" -f $f.Name.Replace('.16.wav', ''), $best.Confidence.ToString('0.00', $inv), $best.Text } }
$r.Dispose()
