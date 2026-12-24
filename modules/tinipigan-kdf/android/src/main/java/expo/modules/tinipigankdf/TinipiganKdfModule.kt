package expo.modules.tinipigankdf

import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec

@OptIn(ExperimentalStdlibApi::class)
class TinipiganKdfModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TinipiganKdf")

    AsyncFunction("derive") { password: String, saltHex: String, iterations: Int ->
      // Older Android releases use the same JS implementation as iOS.
      if (Build.VERSION.SDK_INT < 26) return@AsyncFunction null
      val spec = PBEKeySpec(password.toCharArray(), saltHex.hexToByteArray(), iterations, 256)
      try {
        val key = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
        try {
          key.toHexString()
        } finally {
          key.fill(0)
        }
      } finally {
        spec.clearPassword()
      }
    }
  }
}
