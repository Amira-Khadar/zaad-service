
document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);

  const home = $("home");
  const phone = $("phone");
  const phoneIcon = $("phoneIcon");
  const backHome = $("backHome");
  const numberDisplay = $("number");
  const callButton = $("callButton");
  const deleteButton = $("deleteButton");

  const ussd = $("ussd");
  const ussdMessage = $("ussdMessage");
  const ussdInput = $("ussdInput");
  const sendButton = $("sendButton");
  const cancelButton = $("cancelButton");

  const notice = $("notice");
  const noticeText = $("noticeText");
  const noticeClose = $("noticeClose");

  const SERVICE_CODE = "*888#";
  const DEMO_PIN = "1234";

  let dialedNumber = "";
  let currentHandler = null;
  let recipient = "";
  let amount = "";
  let internetNumber = "25244xxxxxx";
  let selectedBundle = "";

  // PHONE

  function showHome() {
    home.classList.remove("hidden");
    phone.classList.add("hidden");
    ussd.classList.add("hidden");
  }

  function showDialer() {
    home.classList.add("hidden");
    phone.classList.remove("hidden");
    ussd.classList.add("hidden");
  }

  phoneIcon.addEventListener("click", showDialer);
  backHome.addEventListener("click", showHome);

  document.querySelectorAll("[data-digit]").forEach(button => {
    button.addEventListener("click", () => {
      dialedNumber += button.dataset.digit;
      numberDisplay.textContent = dialedNumber;
    });
  });

  deleteButton.addEventListener("click", () => {
    dialedNumber = dialedNumber.slice(0, -1);
    numberDisplay.textContent = dialedNumber;
  });

  callButton.addEventListener("click", () => {
    if (dialedNumber === SERVICE_CODE) {
      dialedNumber = "";
      numberDisplay.textContent = "";
      openZAAD();
    } else if (!dialedNumber) {
      showNotice("Please enter a number.");
    } else {
      showNotice("This is a demo. Enter *888# for ZAAD.");
    }
  });

  function showNotice(message) {
    noticeText.textContent = message;
    notice.classList.remove("hidden");
  }

  noticeClose.addEventListener("click", () => {
    notice.classList.add("hidden");
  });

  // USSD DISPLAY

  function showUSSD(message, handler = null, placeholder = "Enter here") {
    currentHandler = handler;
    ussdMessage.textContent = message;
    ussdInput.value = "";
    ussdInput.placeholder = placeholder;
    ussd.classList.remove("hidden");
    setTimeout(() => ussdInput.focus(), 100);
  }

  function closeUSSD() {
    ussd.classList.add("hidden");
    currentHandler = null;
  }

  function sendInput() {
    if (!currentHandler) return;

    const value = ussdInput.value.trim();
    if (!value) return;

    const handler = currentHandler;
    currentHandler = null;
    handler(value);
  }

  sendButton.addEventListener("click", sendInput);

  ussdInput.addEventListener("keydown", event => {
    if (event.key === "Enter") sendInput();
  });

  cancelButton.addEventListener("click", showMainMenu);

  // START ZAAD

  function openZAAD() {
    showUSSD(
      "<-ZAAD SERVICES->\n\nFadlan geli PIN-kaaga( ENTER YOUR PIN)",
      checkPIN,
      "PIN"
    );
  }

  function checkPIN(pin) {
    if (pin !== DEMO_PIN) {
      showUSSD(
        "PIN-ka aad gelisay waa khalad.\nFadlan geli PIN-kaaga mar kale:",
        checkPIN,
        "PIN"
      );
      return;
    }
    showMainMenu();
  }

  // MAIN MENU

  function showMainMenu() {
    showUSSD(
      "<-ZAAD SERVICES->\n\n" +
      "1. Eeg hadhaagaga\n" +
      "2. Lacag dirid\n" +
      "3. Lacag la bixid\n" +
      "4. Ku iibso\n" +
      "5. Itus dhaqdhaqaaga\n" +
      "6. E-voucher (Recharge)\n" +
      "7. Maareynta\n" +
      "8. Darasalaam Bank\n" +
      "9. TAAJ\n" +
      "00. ka bax",
      mainChoice
    );
  }

  function mainChoice(choice) {
    switch (choice) {
      case "1":
        showUSSD(
          "<-ZAAD SERVICES->\n\n" +
          "Xisaabtaada (4564875-543268999)\n" +
          "Hadhaageedu waa $500.00",
          showMainMenu
        );
        break;
      case "2": sendMoney(); break;
      case "3": withdrawMoney(); break;
      case "4": buyFromMerchant(); break;
      case "5": showHistory(); break;
      case "6": showVoucherMenu(); break;
      case "7": showManagement(); break;
      case "8": showBankMenu(); break;
      case "9": showTaajMenu(); break;
      case "00": closeUSSD(); break;
      default: invalidChoice(showMainMenu);
    }
  }

  // OPTION 2: LACAG DIRID

  function sendMoney() {
    showUSSD("Fadlan geli Mobile-ka", number => {
      if (!/^\d{7,12}$/.test(number)) {
        showUSSD("Fadlan geli mobile sax ah:", sendMoney);
        return;
      }

      recipient = number;

      showUSSD("Fadlan Geli Lacagta", value => {
        if (!validAmount(value)) return sendMoneyAmount();
        amount = value;

        showUSSD(
          "Ma hubtaa inaad u dirtid " + recipient +
          " lacag dhan " + amount +
          " oo khidmadeedu tahay 0.0?\n\n1. Haa\n2. Maya",
          answer => {
            if (answer === "1") {
              showUSSD(
                "Waad ku guulaysatay inaad lacag dirto.\n\nMahadsanid!",
                showMainMenu
              );
            } else if (answer === "2") {
              showMainMenu();
            } else {
              confirmSend();
            }
          }
        );
      });
    }, "Mobile-ka");
  }

  function sendMoneyAmount() {
    showUSSD("Fadlan Geli Lacagta", value => {
      if (!validAmount(value)) return sendMoneyAmount();
      amount = value;
      confirmSend();
    });
  }

  function confirmSend() {
    showUSSD(
      "Ma hubtaa inaad u dirtid " + recipient +
      " lacag dhan " + amount +
      " oo khidmadeedu tahay 0.0?\n\n1. Haa\n2. Maya",
      answer => {
        if (answer === "1") {
          showUSSD("Lacag dirista demo-ga waa lagu guulaystay.", showMainMenu);
        } else {
          showMainMenu();
        }
      }
    );
  }

  // OPTION 3: LACAG LA BIXID

  function withdrawMoney() {
    showUSSD("Fadlan geli Agent ID:", agent => {
      showUSSD("Fadlan Geli Lacagta:", value => {
        if (!validAmount(value)) return withdrawMoney();

        amount = value;
        showUSSD(
          "Ma hubtaa inaad la baxdo " + amount +
          "?\n\n1. Haa\n2. Maya",
          answer => {
            if (answer === "1") {
              showUSSD("Codsigaaga demo-ga waa la xaqiijiyey.", showMainMenu);
            } else {
              showMainMenu();
            }
          }
        );
      });
    });
  }

  // OPTION 4: KU IIBSO

  function buyFromMerchant() {
    showUSSD("Fadlan geli Merchant ID:", merchant => {
      showUSSD("Fadlan geli lacagta:", value => {
        if (!validAmount(value)) return buyFromMerchant();

        amount = value;
        showUSSD(
          "Ma hubtaa inaad bixiso " + amount +
          "?\n\n1. Haa\n2. Maya",
          answer => {
            if (answer === "1") {
              showUSSD("PIN-kaaga geli:", pin => {
                if (pin === DEMO_PIN) {
                  showUSSD("Wax-iibsiga demo-ga waa lagu guulaystay.", showMainMenu);
                } else {
                  showUSSD("PIN khaldan.", showMainMenu);
                }
              });
            } else {
              showMainMenu();
            }
          }
        );
      });
    });
  }

  // OPTION 5: ITUS DHAQDHAQAAQA

  function showHistory() {
    showUSSD(
      "Itus dhaqdhaqaaga\n\n" +
      "1. Dhaqdhaqaaga kaliya\n" +
      "2. Warbixin Kooban\n" +
      "00. Ka bax",
      choice => {
        if (choice === "1") {
          showUSSD(
            "Fadlan Geli aqoonsiga lacag diridda",
            () => showUSSD("Fariin ayaa laguu soo dirayaa", showHistory)
          );
        } else if (choice === "2") {
          showUSSD(
            "Dhaqdhaqaaqii ugu danbeeyay\n" +
            "Wax-iibsigii ugu danbeeyay\n" +
            "Lacag diristii ugu danbeysay\n" +
            "00. Ka bax",
            showHistory
          );
        } else if (choice === "00") {
          showMainMenu();
        } else {
          invalidChoice(showHistory);
        }
      }
    );
  }

  // OPTION 6: E-VOUCHER
  // ORIGINAL MENU WORDING PRESERVED

  function showVoucherMenu() {
    showUSSD(
      "E-voucher (Recharge)\n\n" +
      "1. Ku hadal (Prepaid)\n" +
      "2. Internet\n" +
      "3. Kaafiye\n" +
      "00. Exit",
      choice => {
        if (choice === "1") {
          prepaidMenu();
        } else if (choice === "2") {
          internetMenu();
        } else if (choice === "3") {
          kaafiyeMenu();
        } else if (choice === "00") {
          showMainMenu();
        } else {
          invalidChoice(showVoucherMenu);
        }
      }
    );
  }

  // PREPAID

  function prepaidMenu() {
    showUSSD(
      "Ku hadal (Prepaid)\n\n" +
      "1. My number\n" +
      "2. Another number\n" +
      "00. Back",
      choice => {
        if (choice === "1") {
          internetNumber = "25244xxxxxx";
          prepaidAmount();
        } else if (choice === "2") {
          showUSSD("Fadlan geli Mobile-ka:", number => {
            if (!/^\d{7,12}$/.test(number)) {
              prepaidMenu();
              return;
            }
            internetNumber = number;
            prepaidAmount();
          });
        } else if (choice === "00") {
          showVoucherMenu();
        } else {
          invalidChoice(prepaidMenu);
        }
      }
    );
  }

  function prepaidAmount() {
    showUSSD("Fadlan geli lacagta:", value => {
      if (!validAmount(value)) return prepaidAmount();
      amount = value;

      showUSSD(
        "Number: " + internetNumber +
        "\nLacagta: " + amount +
        "\n\n1. Haa\n2. Maya",
        answer => {
          if (answer === "1") {
            showUSSD("Recharge request completed. Thank you!", showVoucherMenu);
          } else {
            showVoucherMenu();
          }
        }
      );
    });
  }

  // INTERNET SUBMENU - EXACT WORDING

  function internetMenu() {
    showUSSD(
      "Internet\n\n" +
      "1. Ku shubo (Internet)\n" +
      "2. Ugu shun qof kale\n" +
      "00m ka bax",
      choice => {
        if (choice === "1") {
          internetNumber = "25244xxxxxx";
          bundleMenu();
        } else if (choice === "2") {
          showUSSD("Fadlan geli Mobile-ka:", number => {
            if (!/^\d{7,12}$/.test(number)) {
              internetMenu();
              return;
            }
            internetNumber = number;
            bundleMenu();
          });
        } else if (choice === "00") {
          showVoucherMenu();
        } else {
          invalidChoice(internetMenu);
        }
      }
    );
  }

  // INTERNET BUNDLE OPTIONS

  function bundleMenu() {
    showUSSD(
      "Internet\n\n" +
      "0. KEYNAAN $0.5\n" +
      "1. FURSADA MAANTA-$1\n" +
      "2. UNLIMITED\n" +
      "3. XUDHMO FURAN\n" +
      "4. XIDHMO CASRI AH\n" +
      "00. Back",
      choice => {
        const bundles = {
          "0": "KEYNAAN $0.5",
          "1": "FURSADA MAANTA-$1",
          "2": "UNLIMITED",
          "3": "XUDHMO FURAN",
          "4": "XIDHMO CASRI AH"
        };

        if (choice === "00") {
          internetMenu();
          return;
        }

        if (!bundles[choice]) {
          invalidChoice(bundleMenu);
          return;
        }

        selectedBundle = bundles[choice];

        if (choice === "0") {
          confirmKeynaan();
        } else {
          confirmOtherBundle();
        }
      }
    );
  }

  function confirmKeynaan() {
    showUSSD(
      "Macmiil, waxaad dooratay in aad ku shubato " +
      internetNumber +
      " xidhmada Keynaan oo qiimaheedhu yahay $0.5 " +
      "oo ah DATA aan xadidnayn muddo 24 saac ah. " +
      "Fadlan dooro\n\n" +
      "1. Haa\n" +
      "2. Maya",
      choice => {
        if (choice === "1") {
          showUSSD(
            "Thank you, Goodbye!",
            () => closeUSSD()
          );
        } else if (choice === "2") {
          bundleMenu();
        } else {
          confirmKeynaan();
        }
      }
    );
  }

  function confirmOtherBundle() {
    showUSSD(
      "Waxaad dooratay " + selectedBundle +
      "\nMobile: " + internetNumber +
      "\n\n1. Haa\n2. Maya",
      choice => {
        if (choice === "1") {
          showUSSD(
            "Your bundle request has been received.\nThank you!",
            showVoucherMenu
          );
        } else if (choice === "2") {
          bundleMenu();
        } else {
          confirmOtherBundle();
        }
      }
    );
  }

  // KAAFIYE

  function kaafiyeMenu() {
    showUSSD(
      "Kaafiye\n\n" +
      "1. Request Kaafiye\n" +
      "2. Check Kaafiye\n" +
      "00. Back",
      choice => {
        if (choice === "1") {
          showUSSD("Your demo request has been received.", showVoucherMenu);
        } else if (choice === "2") {
          showUSSD("No demo Kaafiye available.", showVoucherMenu);
        } else if (choice === "00") {
          showVoucherMenu();
        } else {
          invalidChoice(kaafiyeMenu);
        }
      }
    );
  }

  // OPTION 7: MAAREYNTA

  function showManagement() {
    showUSSD(
      "Maareynta\n\n" +
      "1. Beddel lambarka Sirta ah\n" +
      "2. Beddel SIM/mobile\n" +
      "3. Beddel luuqadda\n" +
      "4. Wargelin mobile Lumay\n" +
      "5. Activate WAAFI\n" +
      "00. Back",
      choice => {
        const options = {
          "1": "Beddel lambarka Sirta ah",
          "2": "Beddel SIM/mobile",
          "3": "Beddel luuqadda",
          "4": "Wargelin mobile Lumay",
          "5": "Activate WAAFI"
        };

        if (choice === "00") {
          showMainMenu();
        } else if (options[choice]) {
          managementAction(choice);
        } else {
          invalidChoice(showManagement);
        }
      }
    );
  }

  function managementAction(choice) {
    if (choice === "1") {
      showUSSD("Fadlan geli PIN-ka cusub:", pin => {
        if (!/^\d{4}$/.test(pin)) {
          showManagement();
          return;
        }
        showUSSD("Mar kale geli PIN-ka cusub:", repeat => {
          showUSSD(
            pin === repeat ? "PIN-ka waa la beddelay." : "PIN-ku isma laha.",
            showManagement
          );
        });
      });
    } else if (choice === "2") {
      showUSSD("Fadlan geli mobile-ka cusub:", () => {
        showUSSD("Codsigaaga waa la helay.", showManagement);
      });
    } else if (choice === "3") {
      showUSSD(
        "1. Somali\n2. English",
        () => showManagement()
      );
    } else if (choice === "4") {
      showUSSD(
        "1. Haa\n2. Maya",
        () => showManagement()
      );
    } else if (choice === "5") {
      showUSSD(
        "1. Haa\n2. Maya",
        () => showManagement()
      );
    }
  }

  // OPTION 8: DARASALAAM BANK

  function showBankMenu() {
    showUSSD(
      "Darasalaam Bank\n\n" +
      "1. Eeg hadhaagaaga\n" +
      "2. Lacag dhigasho\n" +
      "3. Lacag qaadasho\n" +
      "4. E-Deposit\n" +
      "5. ACC-TO-ACC\n" +
      "6. Beddel PIN-ka Bangiga\n" +
      "7. Furo KAAFI Mobile Banking\n" +
      "00. Ka bax",
      choice => {
        if (choice === "1") {
          showUSSD("Hadhaaga Bangiga demo-ga waa $250.00", showBankMenu);
        } else if (["2", "3", "4", "5"].includes(choice)) {
          bankTransaction(choice);
        } else if (choice === "6") {
          showUSSD("Fadlan geli PIN-ka cusub:", pin => {
            showUSSD("Mar kale geli PIN-ka:", () => {
              showUSSD("Codsiga beddelka PIN-ka waa la helay.", showBankMenu);
            });
          });
        } else if (choice === "7") {
          showUSSD("Codsiga KAAFI Mobile Banking waa la helay.", showBankMenu);
        } else if (choice === "00") {
          showMainMenu();
        } else {
          invalidChoice(showBankMenu);
        }
      }
    );
  }

  function bankTransaction(choice) {
    showUSSD("Fadlan geli account-ka ama lambarka:", account => {
      showUSSD("Fadlan geli lacagta:", value => {
        if (!validAmount(value)) return bankTransaction(choice);

        showUSSD(
          "Account: " + account +
          "\nLacagta: " + value +
          "\n\n1. Haa\n2. Maya",
          answer => {
            if (answer === "1") {
              showUSSD("Codsiga demo-ga waa la helay.", showBankMenu);
            } else {
              showBankMenu();
            }
          }
        );
      });
    });
  }

  // OPTION 9: TAAJ

  function showTaajMenu() {
    showUSSD(
      "TAAJ\n\n" +
      "1. Xawaalad dirid\n" +
      "2. Xogta Xawaalada\n" +
      "3. La xiriir Taaj\n" +
      "00. Back",
      choice => {
        if (choice === "1") {
          showUSSD("Fadlan geli lambarka qaataha:", number => {
            showUSSD("Fadlan geli lacagta:", value => {
              if (!validAmount(value)) return showTaajMenu();
              showUSSD(
                "Lambarka: " + number +
                "\nLacagta: " + value +
                "\n\n1. Haa\n2. Maya",
                answer => {
                  if (answer === "1") {
                    showUSSD("Codsiga xawaaladda demo-ga waa la helay.", showTaajMenu);
                  } else {
                    showTaajMenu();
                  }
                }
              );
            });
          });
        } else if (choice === "2") {
          showUSSD("Fadlan geli aqoonsiga xawaaladda:", reference => {
            showUSSD("Aqoonsiga: " + reference + "\nXaaladda: Demo", showTaajMenu);
          });
        } else if (choice === "3") {
          showUSSD("Fadlan booqo xarunta Taaj ee kuugu dhow.", showTaajMenu);
        } else if (choice === "00") {
          showMainMenu();
        } else {
          invalidChoice(showTaajMenu);
        }
      }
    );
  }

  // HELPERS

  function validAmount(value) {
    const number = Number(value);
    if (!Number.isFinite(number) || number <= 0) {
      showNotice("Please enter a valid amount.");
      return false;
    }
    return true;
  }

  function invalidChoice(backFunction) {
    showUSSD(
      "Doorashada aad gelisay sax ma aha. Fadlan isku day mar kale.",
      () => backFunction()
    );
  }

  // OTHER HOME SCREEN APPS

  document.querySelectorAll("[data-app]").forEach(button => {
    button.addEventListener("click", () => {
      showNotice(button.dataset.app + " demo.");
    });
  });
});
