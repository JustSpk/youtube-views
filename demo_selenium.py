"""
Small Selenium demo against the-internet.herokuapp.com,
a public sandbox site built for practicing browser automation.
"""
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


def run():
    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")
    driver = webdriver.Chrome(options=options)

    try:
        driver.get("https://the-internet.herokuapp.com/login")
        wait = WebDriverWait(driver, 10)

        username = wait.until(EC.presence_of_element_located((By.ID, "username")))
        password = driver.find_element(By.ID, "password")

        username.send_keys("tomsmith")
        password.send_keys("SuperSecretPassword!")
        driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()

        flash = wait.until(EC.presence_of_element_located((By.ID, "flash")))
        print("Result:", flash.text.strip())
    finally:
        driver.quit()


if __name__ == "__main__":
    run()
