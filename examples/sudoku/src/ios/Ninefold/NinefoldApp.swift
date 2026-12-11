import SwiftUI

@main
struct NinefoldApp: App {
    @StateObject private var model = GameModel()
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            NavigationStack {
                HomeView(model: model)
            }
            .tint(DesignTokens.accent)
            .preferredColorScheme(scheme)
            .onChange(of: phase) { _, now in
                if now != .active { model.setPaused(true) } // leaving the app pauses
            }
        }
    }

    private var scheme: ColorScheme? {
        switch model.settings.appearance {
        case .auto: nil
        case .light: .light
        case .dark: .dark
        }
    }
}
