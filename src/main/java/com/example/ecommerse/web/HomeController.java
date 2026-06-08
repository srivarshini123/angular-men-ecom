package com.example.ecommerse.web;

import java.util.Map;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
public class HomeController {

	private static final Map<String, String> LEGACY_PAGE_REDIRECTS = Map.ofEntries(
			Map.entry("index", "/shop"),
			Map.entry("landing", "/landing"),
			Map.entry("product-details", "/shop"),
			Map.entry("auth", "/login"),
			Map.entry("login", "/login"),
			Map.entry("register", "/register"),
			Map.entry("cart", "/cart"),
			Map.entry("checkout", "/checkout"),
			Map.entry("orders", "/orders"),
			Map.entry("admin-dashboard", "/admin"));

	@GetMapping("/")
	public String root() {
		return "forward:/index.html";
	}

	@GetMapping("/{page}.html")
	public String legacyHtmlPage(@PathVariable String page) {
		String target = LEGACY_PAGE_REDIRECTS.get(page);
		if (target != null) {
			return "redirect:" + target;
		}
		return "forward:/index.html";
	}

	@GetMapping({
			"/landing",
			"/shop",
			"/cart",
			"/checkout",
			"/login",
			"/register",
			"/admin",
			"/orders",
			"/orders/**",
			"/product/**"
	})
	public String spaRoutes() {
		return "forward:/index.html";
	}
}
