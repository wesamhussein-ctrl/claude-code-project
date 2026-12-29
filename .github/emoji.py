import sys
f=sys.argv[1]; s=open(f).read()
if 'EmojiCompatInitializer' in s: sys.exit()
if 'xmlns:tools' not in s: s=s.replace('<manifest xmlns:android="http://schemas.android.com/apk/res/android"','<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools"',1)
i=s.rindex('</application>')
s=s[:i].rstrip()+'''

        <!-- خط الإيموجي من خدمات Google لا نحتاجه، وبسببه يغلق أندرويد التطبيق كلما حدّثت Google خدماتها -->
        <provider
            android:name="androidx.startup.InitializationProvider"
            android:authorities="${applicationId}.androidx-startup"
            android:exported="false"
            tools:node="merge">
            <meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" tools:node="remove" />
        </provider>
    '''+s[i:]
assert 'xmlns:tools' in s; open(f,'w').write(s)
