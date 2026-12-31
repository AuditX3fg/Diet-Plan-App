import Capacitor
import UIKit

/// Apple's own tab bar over the page: Liquid Glass on iOS 26 and later, the standard blurred bar before it.
@objc(TabBarPlugin)
public class TabBarPlugin: CAPPlugin, CAPBridgedPlugin, UITabBarDelegate {
    public let identifier = "TabBarPlugin"
    public let jsName = "TabBar"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hide", returnType: CAPPluginReturnPromise)
    ]

    private static let symbols: [String: (String, String)] = [
        "today": ("house", "house.fill"),
        "plan": ("fork.knife", "fork.knife"),
        "week": ("calendar", "calendar"),
        "progress": ("chart.line.uptrend.xyaxis", "chart.line.uptrend.xyaxis"),
        "more": ("ellipsis", "ellipsis")
    ]

    private let tabBar = UITabBar()
    private var ids: [String] = []

    @objc func show(_ call: CAPPluginCall) {
        let items = call.getArray("items", JSObject.self) ?? []
        let selected = call.getString("selected")
        let dark = call.getBool("dark") ?? false
        let rtl = call.getBool("rtl") ?? false
        DispatchQueue.main.async { [weak self] in
            self?.present(items: items, selected: selected, dark: dark, rtl: rtl)
            call.resolve()
        }
    }

    @objc func hide(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            self?.setHidden(true)
            call.resolve()
        }
    }

    private func present(items: [JSObject], selected: String?, dark: Bool, rtl: Bool) {
        guard let view = bridge?.viewController?.view else { return }
        if tabBar.superview == nil {
            tabBar.delegate = self
            tabBar.tintColor = UIColor { $0.userInterfaceStyle == .dark
                ? UIColor(red: 0.19, green: 0.82, blue: 0.60, alpha: 1)
                : UIColor(red: 0, green: 0.48, blue: 0.33, alpha: 1)
            }
            tabBar.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(tabBar)
            NSLayoutConstraint.activate([
                tabBar.leadingAnchor.constraint(equalTo: view.leadingAnchor),
                tabBar.trailingAnchor.constraint(equalTo: view.trailingAnchor),
                tabBar.bottomAnchor.constraint(equalTo: view.bottomAnchor)
            ])
        }
        tabBar.overrideUserInterfaceStyle = dark ? .dark : .light
        tabBar.semanticContentAttribute = rtl ? .forceRightToLeft : .forceLeftToRight

        ids = items.compactMap { $0["id"] as? String }
        let titles = items.map { $0["title"] as? String ?? "" }
        if tabBar.items?.map({ $0.title ?? "" }) != titles {
            tabBar.items = zip(ids, titles).enumerated().map { index, entry in
                let symbol = Self.symbols[entry.0] ?? ("circle", "circle.fill")
                let item = UITabBarItem(title: entry.1, image: UIImage(systemName: symbol.0), selectedImage: UIImage(systemName: symbol.1))
                item.tag = index
                return item
            }
        }
        if let selected, let index = ids.firstIndex(of: selected) {
            tabBar.selectedItem = tabBar.items?[index]
        }
        setHidden(false)
    }

    private func setHidden(_ hidden: Bool) {
        guard tabBar.isHidden != hidden || tabBar.alpha != (hidden ? 0 : 1) else { return }
        if !hidden { tabBar.isHidden = false }
        UIView.animate(withDuration: 0.2) {
            self.tabBar.alpha = hidden ? 0 : 1
        } completion: { _ in
            self.tabBar.isHidden = self.tabBar.alpha == 0
        }
    }

    public func tabBar(_ tabBar: UITabBar, didSelect item: UITabBarItem) {
        guard ids.indices.contains(item.tag) else { return }
        notifyListeners("select", data: ["id": ids[item.tag]])
    }
}

/// The page's controller, with the tab bar added to it.
class AppBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(TabBarPlugin())
    }
}
