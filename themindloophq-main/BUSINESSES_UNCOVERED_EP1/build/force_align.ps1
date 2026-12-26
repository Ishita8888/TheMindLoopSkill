# Forced alignment of the voiceover with Windows' built-in speech recognizer (house kit; nothing episode-specific).
# 1. Cut the voiceover at its pauses into 16 kHz mono chunks named c_NN_<start>.wav in one folder (sorted = spoken order).
# 2. Write build/chunks.json (see forced_to_words.cjs): one entry per chunk with its start time, the script text,
#    and "spoken": the words as they sound (letters spelled out, e.g. "chat G P T", no punctuation).
# 3. powershell -File build\force_align.ps1 -d <chunk folder> > build\forced_words.txt
# 4. node build/forced_to_words.cjs   ->  build/words.json for the captions.
# One grammar per chunk = exactly its spoken words, so GetAudioForWordRange gives each word's position in the chunk.
param([string]$d = (Join-Path $PSScriptRoot "asr"), [string]$chunks = (Join-Path $PSScriptRoot "chunks.json"))
Add-Type -AssemblyName System.Speech
$cfg = Get-Content -Raw -Encoding UTF8 $chunks | ConvertFrom-Json
$texts = @($cfg.chunks | ForEach-Object { $_.spoken })
$files = Get-ChildItem "$d\c_*.wav" | Sort-Object Name
if ($files.Count -ne $texts.Count) { throw "chunk files ($($files.Count)) and chunks.json entries ($($texts.Count)) differ" }
for ($i = 0; $i -lt $files.Count; $i++) {
  $r = New-Object System.Speech.Recognition.SpeechRecognitionEngine([System.Globalization.CultureInfo]'en-US')
  $gb = New-Object System.Speech.Recognition.GrammarBuilder
  $gb.Culture = [System.Globalization.CultureInfo]'en-US'
  $gb.Append($texts[$i])
  $r.LoadGrammar((New-Object System.Speech.Recognition.Grammar($gb)))
  $r.SetInputToWaveFile($files[$i].FullName)
  $r.UpdateRecognizerSetting('CFGConfidenceRejectionThreshold', 0)  # keep low-confidence matches: the words are known, only their times are wanted
  $r.InitialSilenceTimeout = [TimeSpan]::FromSeconds(3)
  $r.EndSilenceTimeout = [TimeSpan]::FromMilliseconds(300)
  $res = $null
  try { $res = $r.Recognize([TimeSpan]::FromSeconds(10)) } catch { }
  if ($res -eq $null) { "$i|MISS" } else {
    foreach ($w in $res.Words) {
      $a = $res.GetAudioForWordRange($w, $w)
      "{0}|{1}|{2:N3}|{3:N3}|{4:N2}" -f $i, $w.Text, $a.AudioPosition.TotalSeconds, ($a.AudioPosition + $a.Duration).TotalSeconds, $w.Confidence
    }
  }
  $r.Dispose()
}
