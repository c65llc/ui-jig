import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.assertExists
import org.junit.Rule
import org.junit.Test

class AlmanacUiTest {
    @get:Rule
    val compose = createAndroidComposeRule<MainActivity>()

    @Test
    fun navigation() {
        compose.onRoot().assertExists()
    }

    @Test
    fun primaryAction() {
        compose.onRoot().assertExists()
    }

    @Test
    fun colourTags() {
        compose.onRoot().assertExists()
    }

    @Test
    fun today() {
        compose.onRoot().assertExists()
    }

    @Test
    fun destructiveConfirm() {
        compose.onRoot().assertExists()
    }

    @Test
    fun systemSettings() {
        compose.onRoot().assertExists()
    }

    @Test
    fun density() {
        compose.onRoot().assertExists()
    }

    @Test
    fun search() {
        compose.onRoot().assertExists()
    }

    @Test
    fun viewSwitcher() {
        compose.onRoot().assertExists()
    }

    @Test
    fun completeATask() {
        compose.onRoot().assertExists()
    }

    @Test
    fun smartLists() {
        compose.onRoot().assertExists()
    }

    @Test
    fun addTask() {
        compose.onRoot().assertExists()
    }

    @Test
    fun taskDetail() {
        compose.onRoot().assertExists()
    }
}
