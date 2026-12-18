# House kit copy (from Under the Hood EP1). Per episode: cut the voiceover at its pauses into asr\c_NN_<start>.wav (16 kHz mono),
# replace $texts with each chunk's words as spoken (spell out letters, e.g. "chat G P T"), then run:
#   powershell -File build\force_align.ps1 -d <folder with c_*.wav>  > build\forced_words.txt
# and node build/forced_to_words.cjs (its chunk list lives in align_words.cjs: update CH there too).
param([string]$d = (Join-Path $PSScriptRoot "asr"))
# Forced alignment with Windows' built-in recognizer: one grammar per chunk = the exact spoken words,
# then GetAudioForWordRange gives each word's position inside the chunk file.
Add-Type -AssemblyName System.Speech
$texts = @(
 'we use chat G P T for all kinds of things',
 'but have you ever wondered how it actually comes up with an answer',
 'your message is split into tokens',
 'small pieces that can be whole words',
 'parts of words',
 'or punctuation',
 'during training',
 'the model practiced predicting what comes next across huge amounts of text',
 'its internal parameters were adjusted as it learned patterns',
 'now imagine it sees',
 'the cat sat on the',
 'it uses all those words as context',
 'possible continuations might be',
 'mat',
 'sofa',
 'or floor',
 'the model scores possible next tokens',
 'then its generation method selects one',
 'not necessarily the highest scoring one',
 'say it selects mat',
 'that piece joins the sentence',
 'the cat sat on the mat',
 'now the model has more context',
 'it predicts again',
 'then again',
 'using each new piece to guide the next',
 'thats how a response grows',
 'one small prediction at a time',
 'thats the loop',
 'under the hood'
)
$files = Get-ChildItem "$d\c_*.wav" | Sort-Object Name
for ($i = 0; $i -lt $files.Count; $i++) {
  $r = New-Object System.Speech.Recognition.SpeechRecognitionEngine([System.Globalization.CultureInfo]'en-US')
  $gb = New-Object System.Speech.Recognition.GrammarBuilder
  $gb.Culture = [System.Globalization.CultureInfo]'en-US'
  $gb.Append($texts[$i])
  $r.LoadGrammar((New-Object System.Speech.Recognition.Grammar($gb)))
  $r.SetInputToWaveFile($files[$i].FullName)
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
