(() => {
    let hideUnclickableEvents = true;
    let hideLastPageClickableEvents = true;
    let hideEventsWithoutCommands = true;
    let lastComparison = null;
    let runQuickCompare = null;

    const oldPanel = document.getElementById("mv-save-event-comparison");
    if (oldPanel) oldPanel.remove();
    const oldMapPreview = document.getElementById(
        "mv-save-compare-map-preview"
    );
    if (oldMapPreview) oldMapPreview.remove();
    const oldToggle = document.getElementById("mv-save-event-comparison-toggle");
    if (oldToggle) oldToggle.remove();
    const oldQuickCompare =
    document.getElementById("mv-save-event-comparison-quick");
    if (oldQuickCompare) oldQuickCompare.remove();
    const oldClickableHighlightButton =
    document.getElementById("mv-save-event-comparison-clickable-highlights");
    if (oldClickableHighlightButton) oldClickableHighlightButton.remove();
    if (window.MVSaveCompareHighlightTimer) {
        clearInterval(window.MVSaveCompareHighlightTimer);
    }
    if (window.MVSaveCompareHighlight) {
        window.MVSaveCompareHighlight.remove();
    }
    if (window.MVSaveComparePendingHighlightTimer) {
        clearInterval(window.MVSaveComparePendingHighlightTimer);
    }
    if (window.MVSaveCompareListedHighlightTimer) {
        clearInterval(window.MVSaveCompareListedHighlightTimer);
    }
    if (window.MVSaveCompareClickableHighlightTimer) {
        clearInterval(window.MVSaveCompareClickableHighlightTimer);
    }
    if (window.MVSaveCompareListedHighlights) {
        window.MVSaveCompareListedHighlights.forEach(marker => marker.remove());
    }
    if (window.MVSaveCompareClickableHighlights) {
        window.MVSaveCompareClickableHighlights.forEach(marker => marker.remove());
    }

    const panel = document.createElement("div");
    panel.id = "mv-save-event-comparison";
    Object.assign(panel.style, {
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
                  width: "1080px",
                  maxWidth: "calc(100vw - 32px)",
                  maxHeight: "88vh",
                  overflowY: "auto",
                  boxSizing: "border-box",
                  padding: "20px",
                  background: "rgba(12,18,16,0.98)",
                  color: "#00ff90",
                  font: "14px monospace",
                  zIndex: "999999",
                  border: "1px solid #00ff90",
                  borderRadius: "10px",
                  boxShadow: "0 12px 48px rgba(0,0,0,0.75)",
                  pointerEvents: "auto",
                  lineHeight: "1.5",
                  whiteSpace: "normal"
    });

    const title = document.createElement("div");
    title.textContent = "SAVE EVENT COMPARISON";
    title.style.cssText =
    "font-weight:bold;font-size:18px;color:#fff;border-bottom:1px solid #00ff90;margin-bottom:14px;padding-bottom:10px;letter-spacing:1px";

    const close = document.createElement("button");
    close.textContent = "x";
    close.style.cssText =
    "position:absolute;right:14px;top:12px;background:#26332e;color:white;border:1px solid #52675d;border-radius:4px;cursor:pointer;font-size:18px;width:32px;height:30px";

    const highlightListButton = document.createElement("button");
    highlightListButton.type = "button";
    highlightListButton.textContent = "◎";
    highlightListButton.title = "Show highlights for listed events on this map";
    highlightListButton.setAttribute("aria-label", highlightListButton.title);
    highlightListButton.setAttribute("aria-pressed", "false");
    highlightListButton.style.cssText =
    "position:fixed;right:66px;bottom:16px;background:#123b2b;color:#00ff90;border:1px solid #00ff90;border-radius:50%;cursor:pointer;font-size:20px;width:42px;height:42px;padding:0;line-height:1;box-shadow:0 4px 14px rgba(0,0,0,0.65);z-index:1000000";

    const clickableHighlightButton = document.createElement("button");
    clickableHighlightButton.id =
    "mv-save-event-comparison-clickable-highlights";
    clickableHighlightButton.type = "button";
    clickableHighlightButton.textContent = "✦";
    clickableHighlightButton.title =
    "Highlight currently active Action Button and Player Touch events";
    clickableHighlightButton.setAttribute(
        "aria-label",
        clickableHighlightButton.title
    );
    clickableHighlightButton.setAttribute("aria-pressed", "false");
    clickableHighlightButton.style.cssText =
    "position:fixed;right:66px;bottom:66px;background:#123b2b;color:#5bd6ff;border:1px solid #5bd6ff;border-radius:50%;cursor:pointer;font-size:20px;width:42px;height:42px;padding:0;line-height:1;box-shadow:0 4px 14px rgba(0,0,0,0.65);z-index:1000000";

    const content = document.createElement("div");
    panel.append(title, close, content);
    document.body.appendChild(panel);
    document.body.appendChild(highlightListButton);
    document.body.appendChild(clickableHighlightButton);

    const toggle = document.createElement("button");
    toggle.id = "mv-save-event-comparison-toggle";
    toggle.type = "button";
    toggle.textContent = "≡";
    toggle.title = "Open save event comparison";
    toggle.setAttribute("aria-label", toggle.title);
    Object.assign(toggle.style, {
        position: "fixed",
        right: "16px",
        bottom: "16px",
        width: "42px",
        height: "42px",
        padding: "0",
        background: "#123b2b",
        color: "#00ff90",
        border: "1px solid #00ff90",
        borderRadius: "50%",
        boxShadow: "0 4px 14px rgba(0,0,0,0.65)",
                  cursor: "pointer",
                  font: "bold 24px monospace",
                  lineHeight: "1",
                  zIndex: "1000000"
    });
    document.body.appendChild(toggle);

    const quickCompareButton = document.createElement("button");
    quickCompareButton.id = "mv-save-event-comparison-quick";
    quickCompareButton.type = "button";
    quickCompareButton.textContent = "⇄";
    quickCompareButton.title = "Quickly compare the selected saves";
    quickCompareButton.setAttribute("aria-label", quickCompareButton.title);
    Object.assign(quickCompareButton.style, {
        position: "fixed",
        right: "16px",
        bottom: "66px",
        width: "42px",
        height: "42px",
        padding: "0",
        background: "#123b2b",
        color: "#00ff90",
        border: "1px solid #00ff90",
        borderRadius: "50%",
        boxShadow: "0 4px 14px rgba(0,0,0,0.65)",
                  cursor: "pointer",
                  font: "bold 22px monospace",
                  lineHeight: "1",
                  zIndex: "1000000"
    });
    quickCompareButton.onclick = () => {
        if (runQuickCompare) {
            runQuickCompare();
        } else {
            content.textContent =
            "Game data is not initialized. Run this script while playing.";
        }
    };
    document.body.appendChild(quickCompareButton);

    let listedEvents = [];
    let listedHighlightsVisible = false;
    let clickableHighlightsVisible = false;

    function setPanelOpen(open) {
        panel.style.display = open ? "block" : "none";
        toggle.textContent = open ? "x" : "≡";
        toggle.title = open
        ? "Close save event comparison"
        : "Open save event comparison";
        toggle.setAttribute("aria-label", toggle.title);
    }

    close.onclick = () => setPanelOpen(false);
    toggle.onclick = () => {
        setPanelOpen(panel.style.display === "none");
        toggle.blur();
    };
    highlightListButton.onclick = () => {
        if (listedHighlightsVisible) {
            listedHighlightsVisible = false;
            clearListedHighlightMarkers();
            updateListedHighlightButton();
        } else {
            listedHighlightsVisible = true;
            showListedEventHighlights();
        }
        highlightListButton.blur();
    };
    clickableHighlightButton.onclick = () => {
        if (clickableHighlightsVisible) {
            clickableHighlightsVisible = false;
            clearClickableHighlightMarkers();
        } else {
            clickableHighlightsVisible = true;
            showClickableEventHighlights();
        }
        updateClickableHighlightButton();
        clickableHighlightButton.blur();
    };

    function updateListedHighlightButton() {
        highlightListButton.setAttribute(
            "aria-pressed",
            listedHighlightsVisible ? "true" : "false"
        );
        highlightListButton.title = listedHighlightsVisible
        ? "Hide listed-event highlights on all maps"
        : "Highlight listed events automatically on all maps";
        highlightListButton.setAttribute(
            "aria-label",
            highlightListButton.title
        );
        highlightListButton.style.background =
        listedHighlightsVisible ? "#17613f" : "#26332e";
    }

    function clearListedHighlightMarkers() {
        if (window.MVSaveCompareListedHighlightTimer) {
            clearInterval(window.MVSaveCompareListedHighlightTimer);
            window.MVSaveCompareListedHighlightTimer = null;
        }
        removeListedHighlightElements();
    }

    function removeListedHighlightElements() {
        if (window.MVSaveCompareListedHighlights) {
            window.MVSaveCompareListedHighlights.forEach(marker => marker.remove());
        }
        window.MVSaveCompareListedHighlights = [];
        window.MVSaveCompareListedHighlightMapId = null;
    }

    function showListedEventHighlights() {
        clearListedHighlightMarkers();
        updateListedHighlightButton();

        const updateMarkers = () => {
            if (!listedHighlightsVisible ||
                !window.$gameMap ||
                !window.$dataMap ||
                !window.Graphics ||
                !Graphics._canvas) return;

            const mapId = $gameMap.mapId();
            if (window.MVSaveCompareListedHighlightMapId !== mapId) {
                removeListedHighlightElements();
                window.MVSaveCompareListedHighlightMapId = mapId;

                const events = listedEvents
                .filter(item => item.mapId === mapId)
                .map(item => $gameMap.event(item.eventId))
                .filter(Boolean);

                window.MVSaveCompareListedHighlights = events.map(event => {
                    const marker = document.createElement("div");
                    Object.assign(marker.style, {
                        position: "fixed",
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "flex-end",
                        boxSizing: "border-box",
                        pointerEvents: "none",
                        zIndex: "99997",
                        border: "3px solid #ffe600",
                        borderRadius: "5px",
                        background: "rgba(255,230,0,0.18)",
                                  boxShadow: "0 0 10px 2px rgba(255,230,0,0.65)"
                    });

                    const label = document.createElement("span");
                    label.textContent = "#" + event.eventId();
                    label.style.cssText =
                    "background:#ffe600;color:#111;font:bold 11px monospace;padding:1px 4px;border-radius:0 0 0 4px";
                    marker.appendChild(label);
                    document.body.appendChild(marker);
                    return marker;
                });
            }

            const events = listedEvents
            .filter(item => item.mapId === mapId)
            .map(item => $gameMap.event(item.eventId))
            .filter(Boolean);

            const rect = Graphics._canvas.getBoundingClientRect();
            const scaleX = rect.width / Graphics.width;
            const scaleY = rect.height / Graphics.height;
            const tileWidth = $gameMap.tileWidth();
            const tileHeight = $gameMap.tileHeight();
            const pulse = 0.6 + Math.abs(Math.sin(Date.now() / 180)) * 0.4;

            events.forEach((event, index) => {
                const marker = window.MVSaveCompareListedHighlights[index];
                if (!marker) return;

                marker.style.left =
                rect.left + (event.screenX() - tileWidth / 2) * scaleX + "px";
                marker.style.top =
                rect.top + (event.screenY() - tileHeight) * scaleY + "px";
                marker.style.width = tileWidth * scaleX + "px";
                marker.style.height = tileHeight * scaleY + "px";
                marker.style.opacity = pulse;
            });
        };

        updateMarkers();
        window.MVSaveCompareListedHighlightTimer =
        setInterval(updateMarkers, 50);
        updateMarkers();
        updateListedHighlightButton();
    }

    function updateClickableHighlightButton() {
        clickableHighlightButton.setAttribute(
            "aria-pressed",
            clickableHighlightsVisible ? "true" : "false"
        );
        clickableHighlightButton.title = clickableHighlightsVisible
        ? "Hide currently active Action Button and Player Touch event highlights"
        : "Highlight currently active Action Button and Player Touch events";
        clickableHighlightButton.setAttribute(
            "aria-label",
            clickableHighlightButton.title
        );
        clickableHighlightButton.style.background =
        clickableHighlightsVisible ? "#16485a" : "#26332e";
    }

    function clearClickableHighlightMarkers() {
        if (window.MVSaveCompareClickableHighlightTimer) {
            clearInterval(window.MVSaveCompareClickableHighlightTimer);
            window.MVSaveCompareClickableHighlightTimer = null;
        }
        if (window.MVSaveCompareClickableHighlights) {
            window.MVSaveCompareClickableHighlights.forEach(marker =>
            marker.remove()
            );
        }
        window.MVSaveCompareClickableHighlights = [];
        window.MVSaveCompareClickableHighlightMapId = null;
        window.MVSaveCompareClickableHighlightSignature = null;
        window.MVSaveCompareLiveClickableEvents = [];
    }

    function showClickableEventHighlights() {
        clearClickableHighlightMarkers();
        updateClickableHighlightButton();

        const updateMarkers = () => {
            if (!clickableHighlightsVisible ||
                !window.$gameMap ||
                !window.$dataMap ||
                !window.Graphics ||
                !Graphics._canvas) return;

            const mapId = $gameMap.mapId();
            const liveClickableEvents =
            $gameMap.events().filter(event =>
            event._pageIndex === 0 &&
            (event._trigger === 0 || event._trigger === 1) &&
            (event._priorityType === 0 || event._priorityType === 1) &&
            hasActivePageCommands(event) &&
            !event.isTransparent() &&
            isPassableInAnyDirection(event) &&
            (event.tileId() > 0 || !!event.characterName())
            );
            const liveSignature =
            liveClickableEvents.map(event => event.eventId()).join(",");
            const signatureKey = mapId + ":" + liveSignature;

            if (window.MVSaveCompareClickableHighlightMapId !== mapId ||
                window.MVSaveCompareClickableHighlightSignature !== signatureKey) {
                if (window.MVSaveCompareClickableHighlights) {
                    window.MVSaveCompareClickableHighlights.forEach(marker =>
                    marker.remove()
                    );
                }
                window.MVSaveCompareClickableHighlights = [];
            window.MVSaveCompareClickableHighlightMapId = mapId;
            window.MVSaveCompareClickableHighlightSignature = signatureKey;

            window.MVSaveCompareClickableHighlights =
            liveClickableEvents.map(event => {
                const marker = document.createElement("div");
                Object.assign(marker.style, {
                    position: "fixed",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "flex-end",
                    boxSizing: "border-box",
                    pointerEvents: "none",
                    zIndex: "99996",
                    border: "3px solid #5bd6ff",
                    borderRadius: "5px",
                    background: "rgba(40,190,255,0.2)",
                              boxShadow: "0 0 10px 2px rgba(40,190,255,0.7)"
                });

                const label = document.createElement("span");
                label.textContent = "#" + event.eventId();
                label.style.cssText =
                "position:absolute;top:0;left:100%;margin-left:2px;background:#5bd6ff;color:#111;font:bold 11px monospace;padding:2px 4px;border-radius:3px;white-space:nowrap";
                marker.appendChild(label);
                document.body.appendChild(marker);
                return marker;
            });
            window.MVSaveCompareLiveClickableEvents = liveClickableEvents;
                }

                const events = window.MVSaveCompareLiveClickableEvents || [];
                const rect = Graphics._canvas.getBoundingClientRect();
                const scaleX = rect.width / Graphics.width;
                const scaleY = rect.height / Graphics.height;
                const tileWidth = $gameMap.tileWidth();
                const tileHeight = $gameMap.tileHeight();
                const pulse = 0.6 + Math.abs(Math.sin(Date.now() / 180)) * 0.4;

                events.forEach((event, index) => {
                    const marker = window.MVSaveCompareClickableHighlights[index];
                    if (!marker) return;

                    marker.style.left =
                    rect.left + (event.screenX() - tileWidth / 2) * scaleX + "px";
                    marker.style.top =
                    rect.top + (event.screenY() - tileHeight) * scaleY + "px";
                    marker.style.width = tileWidth * scaleX + "px";
                    marker.style.height = tileHeight * scaleY + "px";
                    marker.style.opacity = pulse;
                });
        };

        window.MVSaveCompareClickableHighlightTimer =
        setInterval(updateMarkers, 50);
        updateMarkers();
    }

    function isPassableInAnyDirection(event) {
        const directions = [
            { direction: 2, dx: 0, dy: 1 },
            { direction: 4, dx: -1, dy: 0 },
            { direction: 6, dx: 1, dy: 0 },
            { direction: 8, dx: 0, dy: -1 }
        ];
        const tiles = [{ x: event.x, y: event.y }].concat(
            directions.map(direction => ({
                x: event.x + direction.dx,
                y: event.y + direction.dy
            }))
        );

        return tiles.some(tile =>
        directions.some(direction =>
        $gameMap.isPassable(tile.x, tile.y, direction.direction)
        )
        );
    }

    function hasPageCommands(page) {
        return !!page && Array.isArray(page.list) &&
        page.list.some(command =>
        command && command.code !== 0
        );
    }

    function hasActivePageCommands(event) {
        if (!event || typeof event.event !== "function") return false;

        const eventData = event.event();
        return !!eventData &&
        Array.isArray(eventData.pages) &&
        hasPageCommands(eventData.pages[event._pageIndex]);
    }

    function makeButton(label, callback) {
        const button = document.createElement("button");
        button.textContent = label;
        Object.assign(button.style, {
            display: "block",
            width: "auto",
            minWidth: "260px",
            margin: "16px auto",
            padding: "10px 18px",
            background: "#123b2b",
            color: "#00ff90",
            border: "1px solid #00ff90",
            borderRadius: "6px",
            cursor: "pointer",
            font: "bold 13px monospace"
        });
        button.onclick = callback;
        return button;
    }

    function makeSaveOptionLabel(saveId, info) {
        const details = [info.title, info.playtime].filter(Boolean).join(" / ");
        return "Save " + saveId + (details ? " - " + details : "");
    }

    function getSaveSlots() {
        const slots = [];

        for (let saveId = 1; saveId <= DataManager.maxSavefiles(); saveId++) {
            const info = DataManager.loadSavefileInfo(saveId);
            if (info) slots.push({ id: saveId, info: info });
        }

        return slots;
    }

    function loadSaveContents(saveId) {
        return Promise.resolve().then(() => StorageManager.load(saveId)).then(json => {
            if (typeof json !== "string") {
                throw new Error("Save data was not returned as JSON.");
            }
            return JsonEx.parse(json);
        });
    }

    function getSelfSwitches(contents) {
        return contents.selfSwitches && contents.selfSwitches._data || {};
    }

    function getDataArray(object) {
        return object && object._data || [];
    }

    function makeSnapshot(contents) {
        return {
            switches: getDataArray(contents.switches),
                variables: getDataArray(contents.variables),
 selfSwitches: getSelfSwitches(contents),
 party: contents.party || {},
 actors: contents.party && contents.party._actors || []
        };
    }

    function currentSnapshot() {
        return {
            switches: getDataArray($gameSwitches),
                variables: getDataArray($gameVariables),
 selfSwitches: getSelfSwitches({ selfSwitches: $gameSelfSwitches }),
 party: $gameParty,
 actors: $gameParty._actors || []
        };
    }

    function loadMapData(mapId) {
        const mapNumber = String(mapId).padZero(3);
        const fileNames = [
            "Map" + mapNumber + ".json",
            "Map" + mapNumber + "_.json"
        ];

        function loadFile(index) {
            if (index >= fileNames.length) {
                return Promise.reject(
                    new Error("Could not load " + fileNames.join(" or ") + ".")
                );
            }

            const fileName = fileNames[index];
            return new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open("GET", "data/" + fileName);
                xhr.overrideMimeType("application/json");
                xhr.onload = () => {
                    if ((xhr.status >= 200 && xhr.status < 300) ||
                        (xhr.status === 0 && xhr.responseText)) {
                        try {
                            resolve(JSON.parse(xhr.responseText));
                        } catch (error) {
                            reject(
                                new Error(fileName + " contains invalid JSON.")
                            );
                        }
                    } else if (index + 1 < fileNames.length) {
                        loadFile(index + 1).then(resolve, reject);
                    } else {
                        reject(new Error("Could not load " + fileName +
                        " (HTTP " + xhr.status + ")."));
                    }
                };
                xhr.onerror = () => {
                    if (index + 1 < fileNames.length) {
                        loadFile(index + 1).then(resolve, reject);
                    } else {
                        reject(new Error("Could not load " + fileName + "."));
                    }
                };
                xhr.send();
            });
        }

        return loadFile(0);
    }

    function pageConditionsMet(page, snapshot, mapId, eventId) {
        const conditions = page.conditions || {};

        if (conditions.switch1Valid &&
            !snapshot.switches[conditions.switch1Id]) return false;
        if (conditions.switch2Valid &&
            !snapshot.switches[conditions.switch2Id]) return false;
        if (conditions.variableValid &&
            Number(snapshot.variables[conditions.variableId] || 0) <
            conditions.variableValue) return false;
        if (conditions.selfSwitchValid &&
            !snapshot.selfSwitches[
                [mapId, eventId, conditions.selfSwitchCh].join(",")
            ]) return false;
        if (conditions.itemValid &&
            !(snapshot.party._items &&
            snapshot.party._items[conditions.itemId] > 0)) return false;
        if (conditions.actorValid &&
            snapshot.actors.indexOf(conditions.actorId) < 0) return false;

        return true;
    }

    function getActivePage(event, snapshot, mapId) {
        if (!event || !event.pages) return 0;

        for (let index = event.pages.length - 1; index >= 0; index--) {
            if (pageConditionsMet(
                event.pages[index],
                snapshot,
                mapId,
                event.id
            )) {
                return index + 1;
            }
        }

        return 0;
    }

    function compareSelectedSaves(firstId, secondId, result, slots) {
        result.textContent = "Loading save data...";

        function loadSelected(value) {
            return value === "current"
            ? Promise.resolve(currentSnapshot())
            : loadSaveContents(Number(value));
        }

        Promise.all([
            loadSelected(firstId),
                    loadSelected(secondId)
        ]).then(contents => {
            const first = firstId === "current"
            ? contents[0]
            : makeSnapshot(contents[0]);
            const second = secondId === "current"
            ? contents[1]
            : makeSnapshot(contents[1]);
            const mapIds = [];

            for (let mapId = 1; mapId < $dataMapInfos.length; mapId++) {
                if ($dataMapInfos[mapId]) mapIds.push(mapId);
            }

            return Promise.all(mapIds.map(mapId =>
            loadMapData(mapId).then(mapData => ({
                mapId: mapId,
                mapData: mapData
            }))
            )).then(maps => {
                const changed = {};
                const pageOneEvents = [];

                maps.forEach(entry => {
                    const mapId = entry.mapId;
                    (entry.mapData.events || []).forEach(event => {
                        if (!event) return;

                        const firstPage = getActivePage(event, first, mapId);
                        const secondPage = getActivePage(event, second, mapId);
                        if (secondPage === 1 &&
                            event.pages[0] &&
                            event.pages[0].trigger === 0) {
                            pageOneEvents.push({
                                mapId: mapId,
                                eventId: event.id
                            });
                            }
                            if (secondPage <= firstPage) return;

                            if (!changed[mapId]) changed[mapId] = [];
                            changed[mapId].push({
                                eventId: event.id,
                                name: event.name,
                                x: event.x,
                                y: event.y,
                                firstPage: firstPage,
                                secondPage: secondPage,
                                pageCount: event.pages.length,
                                firstPageData: firstPage
                                ? event.pages[firstPage - 1]
                                : null,
                                secondPageData: event.pages[secondPage - 1]
                            });
                    });
                });

                renderChanges(
                    changed,
                    firstId,
                    secondId,
                    result,
                    slots,
                    pageOneEvents
                );
            });
        }).catch(error => {
            console.error("[MV Save Comparator] Save comparison failed:", error);
            result.textContent = "Could not compare saves: " + error.message;
        });
    }

    function renderChanges(
        changed,
        firstId,
        secondId,
        result,
        slots,
        pageOneEvents
    ) {
        lastComparison = {
            changed: changed,
            firstId: firstId,
            secondId: secondId,
            result: result,
            slots: slots,
            pageOneEvents: pageOneEvents
        };
        result.innerHTML = "";
        const allEvents = Object.keys(changed)
        .reduce((events, mapId) => events.concat(changed[mapId]), []);
        const hiddenCount = allEvents.filter(event =>
        !hasEventGraphic(event.secondPageData)
        ).length;
        const lastPageClickableCount = allEvents.filter(event =>
        event.secondPage === event.pageCount &&
        hasEventGraphic(event.secondPageData)
        ).length;
        const noCommandsCount = allEvents.filter(event =>
        !hasPageCommands(event.secondPageData)
        ).length;

        function makeFilterButton(label, callback) {
            const button = makeButton(label, callback);
            button.style.minWidth = "0";
            button.style.margin = "12px 8px 12px 0";
            button.style.padding = "7px 12px";
            return button;
        }

        const filterButton = makeFilterButton(
            hideUnclickableEvents
            ? "SHOW UNCLICKABLE EVENTS (" + hiddenCount + ")"
            : "HIDE UNCLICKABLE EVENTS (" + hiddenCount + ")",
                                              () => {
                                                  hideUnclickableEvents = !hideUnclickableEvents;
                                                  renderChanges(
                                                      lastComparison.changed,
                                                      lastComparison.firstId,
                                                      lastComparison.secondId,
                                                      lastComparison.result,
                                                      lastComparison.slots,
                                                      lastComparison.pageOneEvents
                                                  );
                                              }
        );
        result.appendChild(filterButton);

        result.appendChild(makeFilterButton(
            hideLastPageClickableEvents
            ? "SHOW LAST-PAGE CLICKABLE EVENTS (" +
            lastPageClickableCount + ")"
            : "HIDE LAST-PAGE CLICKABLE EVENTS (" +
            lastPageClickableCount + ")",
            () => {
                hideLastPageClickableEvents = !hideLastPageClickableEvents;
                renderChanges(
                    lastComparison.changed,
                    lastComparison.firstId,
                    lastComparison.secondId,
                    lastComparison.result,
                    lastComparison.slots,
                    lastComparison.pageOneEvents
                );
            }
        ));

        result.appendChild(makeFilterButton(
            hideEventsWithoutCommands
            ? "SHOW EVENTS WITHOUT COMMANDS (" + noCommandsCount + ")"
            : "HIDE EVENTS WITHOUT COMMANDS (" + noCommandsCount + ")",
            () => {
                hideEventsWithoutCommands = !hideEventsWithoutCommands;
                renderChanges(
                    lastComparison.changed,
                    lastComparison.firstId,
                    lastComparison.secondId,
                    lastComparison.result,
                    lastComparison.slots,
                    lastComparison.pageOneEvents
                );
            }
        ));

        const visibleChanged = {};
        Object.keys(changed).forEach(mapId => {
            visibleChanged[mapId] = changed[mapId].filter(event =>
            (!hideUnclickableEvents ||
            hasEventGraphic(event.secondPageData)) &&
            (!hideLastPageClickableEvents ||
            event.secondPage !== event.pageCount ||
            !hasEventGraphic(event.secondPageData)) &&
            (!hideEventsWithoutCommands ||
            hasPageCommands(event.secondPageData))
            );
            if (!visibleChanged[mapId].length) delete visibleChanged[mapId];
        });
            listedEvents = Object.keys(visibleChanged).reduce((events, mapId) =>
            events.concat(visibleChanged[mapId].map(event => ({
                mapId: Number(mapId),
                                                              eventId: event.eventId
            }))), []);
            if (listedHighlightsVisible) showListedEventHighlights();
            if (clickableHighlightsVisible) showClickableEventHighlights();

            const mapIds = Object.keys(changed)
            .filter(mapId => visibleChanged[mapId])
            .sort((a, b) => Number(a) - Number(b));

            if (!mapIds.length) {
                const message = document.createElement("div");
                message.textContent = allEvents.length &&
                (hideUnclickableEvents || hideLastPageClickableEvents ||
                hideEventsWithoutCommands)
                ? "No events match the current filters. Use the filter buttons above to show more events."
                : "No newly active event pages found.";
                result.appendChild(message);
                return;
            }

            const firstSlot = slots.find(slot => String(slot.id) === firstId);
            const secondSlot = slots.find(slot => String(slot.id) === secondId);
            const firstLabel = firstId === "current"
            ? "Current session"
            : makeSaveOptionLabel(Number(firstId), firstSlot.info);
            const secondLabel = secondId === "current"
            ? "Current session"
            : makeSaveOptionLabel(Number(secondId), secondSlot.info);

            const summary = document.createElement("div");
            summary.textContent =
            "Newly active pages: " + firstLabel + " -> " + secondLabel;
            summary.style.cssText =
            "color:white;font-weight:bold;margin-top:8px";
            result.appendChild(summary);

            mapIds.forEach(mapId => {
                const mapInfo = $dataMapInfos[mapId];
                const mapEvents = visibleChanged[mapId]
                .slice()
                .sort((a, b) => a.eventId - b.eventId);
                const mapSection = document.createElement("div");
                mapSection.style.cssText =
                "border:1px solid #3b5548;border-radius:7px;padding:14px;margin-top:12px;background:#151d19";

                const mapHeading = document.createElement("div");
                mapHeading.style.cssText =
                "display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px";

                const mapHeadingLabel = document.createElement("span");
                mapHeadingLabel.textContent =
                "Changed - Map " + mapId +
                (mapInfo && mapInfo.name ? " - " + mapInfo.name : "");
                mapHeadingLabel.style.cssText =
                "color:white;font-weight:bold;font-size:15px";

                const destinationEvent = mapEvents[0];
                const teleportButton = document.createElement("button");
                teleportButton.type = "button";
                teleportButton.textContent = "Teleport to map";
                teleportButton.title =
                "Teleport to Map " + mapId + " at Event #" +
                destinationEvent.eventId;
                teleportButton.style.cssText =
                "flex-shrink:0;background:#123b2b;color:#00ff90;border:1px solid #00ff90;border-radius:4px;padding:5px 9px;cursor:pointer;font:12px monospace";
                teleportButton.onclick = () => {
                    if (!window.$gamePlayer ||
                        typeof $gamePlayer.reserveTransfer !== "function" ||
                        !window.SceneManager ||
                        !window.Scene_Map) {
                        teleportButton.title =
                        "Game data is not initialized; run this script while playing.";
                        return;
                    }

                    $gamePlayer.reserveTransfer(
                        Number(mapId),
                        destinationEvent.x,
                        destinationEvent.y,
                        0,
                        0
                    );
                    if (!(SceneManager._scene instanceof Scene_Map)) {
                        SceneManager.goto(Scene_Map);
                    }
                    teleportButton.blur();
                };
                mapHeading.append(mapHeadingLabel, teleportButton);
                mapSection.appendChild(mapHeading);

                const eventGrid = document.createElement("div");
                eventGrid.style.cssText =
                "display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px";

                mapEvents.forEach(event => {
                    const eventSection = document.createElement("div");
                    eventSection.style.cssText =
                    "border:1px solid #34463d;border-radius:5px;padding:10px;background:#101613;cursor:pointer";
                    eventSection.title =
                    "Open a separate map preview without moving the player or activating the event";
                    eventSection.tabIndex = 0;
                    eventSection.setAttribute("role", "button");

                    const openMapPreview = () => {
                        const feedback = eventSection.querySelector(
                            ".mv-save-compare-feedback"
                        ) || document.createElement("div");
                        feedback.className = "mv-save-compare-feedback";
                        feedback.style.cssText =
                        "margin-top:6px;color:#ffd166;font-size:11px";
                        if (!feedback.parentNode) {
                            eventSection.appendChild(feedback);
                        }
                        feedback.textContent = "Loading map preview...";
                        loadMapData(Number(mapId)).then(mapData => {
                            feedback.textContent = "";
                            showMapEventPreview(
                                Number(mapId),
                                mapInfo && mapInfo.name,
                                event,
                                mapData
                            );
                        }).catch(error => {
                            console.error(
                                "[MV Save Comparator] Map preview failed:",
                                error
                            );
                            feedback.textContent =
                            "Could not load map preview: " + error.message;
                        });
                    };
                    eventSection.addEventListener("click", openMapPreview);
                    eventSection.addEventListener("keydown", keyEvent => {
                        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
                            keyEvent.preventDefault();
                            keyEvent.stopPropagation();
                            openMapPreview();
                        }
                    });

                    const eventHeading = document.createElement("div");
                    eventHeading.textContent =
                    "Event #" + event.eventId +
                    (event.name ? " - " + event.name : "");
                    eventHeading.style.cssText =
                    "color:#fff;font-weight:bold;margin-bottom:5px";
                    eventSection.appendChild(eventHeading);

                    if (event.pageCount > 1 &&
                        event.secondPage === event.pageCount) {
                        const endedLabel = document.createElement("div");
                    endedLabel.textContent = "Event ended on its last page";
                    endedLabel.style.cssText =
                    "color:#ffd166;font-size:12px;font-weight:bold";
                    eventSection.appendChild(endedLabel);
                        }

                        const graphicChange = document.createElement("div");
                        Object.assign(graphicChange.style, {
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            margin: "8px 0"
                        });
                        if (sameEventGraphic(
                            event.firstPageData,
                            event.secondPageData
                        )) {
                            graphicChange.appendChild(
                                createEventGraphic(
                                    event.secondPageData,
                                    event.secondPage
                                )
                            );
                        } else {
                            graphicChange.appendChild(
                                createEventGraphic(
                                    event.firstPageData,
                                    event.firstPage
                                )
                            );

                            const arrow = document.createElement("div");
                            arrow.textContent = ">";
                            arrow.style.cssText =
                            "color:#00ff90;font-size:22px;font-weight:bold";
                            graphicChange.appendChild(arrow);
                            graphicChange.appendChild(
                                createEventGraphic(
                                    event.secondPageData,
                                    event.secondPage
                                )
                            );
                        }
                        eventSection.appendChild(graphicChange);
                        eventGrid.appendChild(eventSection);
                });

                mapSection.appendChild(eventGrid);
                result.appendChild(mapSection);
            });
    }

    function showMapEventPreview(mapId, mapName, event, mapData) {
        const oldPreview = document.getElementById(
            "mv-save-compare-map-preview"
        );
        if (oldPreview) oldPreview.remove();

        const overlay = document.createElement("div");
        overlay.id = "mv-save-compare-map-preview";
        Object.assign(overlay.style, {
            position: "fixed",
            top: "0",
            right: "0",
            bottom: "0",
            left: "0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            boxSizing: "border-box",
            background: "rgba(0,0,0,0.82)",
            zIndex: "1000001"
        });

        const dialog = document.createElement("div");
        Object.assign(dialog.style, {
            position: "relative",
            width: "900px",
            maxWidth: "calc(100vw - 40px)",
            maxHeight: "90vh",
            overflow: "auto",
            boxSizing: "border-box",
            padding: "18px",
            background: "#101613",
            color: "#00ff90",
            font: "14px monospace",
            border: "1px solid #00ff90",
            borderRadius: "8px",
            boxShadow: "0 12px 48px rgba(0,0,0,0.75)"
        });

        const close = document.createElement("button");
        close.type = "button";
        close.textContent = "×";
        close.title = "Close map preview";
        close.style.cssText =
        "position:absolute;right:12px;top:10px;background:#26332e;color:white;border:1px solid #52675d;border-radius:4px;cursor:pointer;font-size:20px;width:32px;height:30px";
        close.onclick = () => overlay.remove();

        const heading = document.createElement("div");
        heading.textContent =
        "MAP PREVIEW — Map " + mapId +
        (mapName ? " - " + mapName : "");
        heading.style.cssText =
        "color:white;font-weight:bold;font-size:16px;margin:0 40px 8px 0";

        const details = document.createElement("div");
        details.textContent =
        "Event #" + event.eventId +
        (event.name ? " - " + event.name : "") +
        " at (" + event.x + ", " + event.y + ")";
        details.style.cssText = "color:#aebdb4;margin-bottom:12px";

        const body = document.createElement("div");
        Object.assign(body.style, {
            display: "flex",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "16px"
        });

        const mapCanvas = document.createElement("canvas");
        const mapWidth = Number(mapData.width);
        const mapHeight = Number(mapData.height);
        if (!Number.isInteger(mapWidth) || mapWidth <= 0 ||
            !Number.isInteger(mapHeight) || mapHeight <= 0 ||
            !Array.isArray(mapData.data)) {
            throw new Error("Map data has invalid dimensions or tile data.");
        }

        const cellSize = Math.max(
            1,
            Math.min(16, 700 / mapWidth, 500 / mapHeight)
        );
        mapCanvas.width = Math.ceil(mapWidth * cellSize);
        mapCanvas.height = Math.ceil(mapHeight * cellSize);
        mapCanvas.style.cssText =
        "max-width:100%;height:auto;image-rendering:pixelated;border:1px solid #52675d;background:#101613";
        const context = mapCanvas.getContext("2d");
        const layerSize = mapWidth * mapHeight;
        const layerCount = Math.floor(mapData.data.length / layerSize);

        for (let y = 0; y < mapHeight; y++) {
            for (let x = 0; x < mapWidth; x++) {
                let tileId = 0;
                for (let layer = Math.min(3, layerCount - 1);
                    layer >= 0;
                    layer--) {
                    const value =
                    mapData.data[layer * layerSize + y * mapWidth + x];
                    if (value) {
                        tileId = value;
                        break;
                    }
                }

                const hue = tileId ? (tileId * 47) % 360 : 0;
                context.fillStyle = tileId
                ? "hsl(" + hue + ", 24%, 34%)"
                : "#1a211e";
                context.fillRect(
                    x * cellSize,
                    y * cellSize,
                    Math.ceil(cellSize),
                    Math.ceil(cellSize)
                );
            }
        }

        context.strokeStyle = "rgba(255,255,255,0.12)";
        context.lineWidth = 1;
        for (let x = 0; x <= mapWidth; x++) {
            context.beginPath();
            context.moveTo(x * cellSize, 0);
            context.lineTo(x * cellSize, mapCanvas.height);
            context.stroke();
        }
        for (let y = 0; y <= mapHeight; y++) {
            context.beginPath();
            context.moveTo(0, y * cellSize);
            context.lineTo(mapCanvas.width, y * cellSize);
            context.stroke();
        }

        if (Number.isInteger(event.x) && Number.isInteger(event.y) &&
            event.x >= 0 && event.x < mapWidth &&
            event.y >= 0 && event.y < mapHeight) {
            const markerX = event.x * cellSize;
            const markerY = event.y * cellSize;
            context.fillStyle = "rgba(255,230,0,0.5)";
            context.fillRect(markerX, markerY, cellSize, cellSize);
            context.strokeStyle = "#ffe600";
            context.lineWidth = 2;
            context.strokeRect(
                markerX + 1,
                markerY + 1,
                Math.max(0, cellSize - 2),
                Math.max(0, cellSize - 2)
            );
        }

        body.appendChild(mapCanvas);

        const eventDetails = document.createElement("div");
        eventDetails.style.cssText =
        "display:flex;flex-direction:column;align-items:center;gap:8px;color:#aebdb4";
        const graphic = createEventGraphic(
            event.secondPageData,
            event.secondPage
        );
        const graphicCanvas = graphic.querySelector("canvas");
        if (graphicCanvas) {
            graphicCanvas.style.width = "88px";
            graphicCanvas.style.height = "88px";
        }
        eventDetails.appendChild(graphic);
        const key = document.createElement("div");
        key.textContent = "Yellow tile: selected event";
        key.style.fontSize = "11px";
        eventDetails.appendChild(key);
        body.appendChild(eventDetails);

        const note = document.createElement("div");
        note.textContent =
        "Static tile-layout preview (colors distinguish tile IDs); the player stays in place and the event is not activated.";
        note.style.cssText = "color:#7f998c;font-size:11px;margin-top:12px";

        dialog.append(close, heading, details, body, note);
        overlay.appendChild(dialog);
        overlay.addEventListener("click", clickEvent => {
            if (clickEvent.target === overlay) overlay.remove();
        });
        document.body.appendChild(overlay);
    }

    function hasEventGraphic(page) {
        const image = page && page.image;
        return !!image && (
            image.tileId > 0 ||
            !!image.characterName
        );
    }

    function sameEventGraphic(firstPage, secondPage) {
        const firstImage = firstPage && firstPage.image || {};
        const secondImage = secondPage && secondPage.image || {};

        return firstImage.tileId === secondImage.tileId &&
        firstImage.characterName === secondImage.characterName &&
        firstImage.characterIndex === secondImage.characterIndex;
    }

    function createEventGraphic(page, pageNumber) {
        const container = document.createElement("div");
        container.style.cssText =
        "display:flex;flex-direction:column;align-items:center;gap:3px;min-width:58px;color:#aebdb4;font-size:11px";

        const canvas = document.createElement("canvas");
        canvas.width = 48;
        canvas.height = 48;
        canvas.style.cssText =
        "width:48px;height:48px;image-rendering:pixelated;background:#202923;border:1px solid #52675d;border-radius:4px";
        container.appendChild(canvas);

        const caption = document.createElement("div");
        caption.textContent = pageNumber ? "Page " + pageNumber : "No page";
        container.appendChild(caption);

        const imageData = page && page.image;
        if (!imageData || !pageNumber) {
            drawGraphicPlaceholder(canvas, "-");
            return container;
        }

        if (imageData.tileId > 0) {
            drawGraphicPlaceholder(canvas, "T" + imageData.tileId);
            canvas.title = "Tile " + imageData.tileId;
            return container;
        }

        if (!imageData.characterName) {
            drawGraphicPlaceholder(canvas, "None");
            return container;
        }

        canvas.title = imageData.characterName;
        const bitmap = ImageManager.loadCharacter(imageData.characterName);
        bitmap.addLoadListener(() => {
            const image = bitmap._image;
            if (!image || !image.width || !image.height) return;

            const isBig = ImageManager.isBigCharacter(imageData.characterName);
            const cellWidth = image.width / (isBig ? 3 : 12);
            const cellHeight = image.height / (isBig ? 4 : 8);
            const frameWidth = cellWidth;
            const frameHeight = cellHeight;
            const pattern = imageData.pattern || 0;
            const directionRow = imageData.direction / 2 - 1;
            const sourceX = isBig
            ? pattern * cellWidth
            : (imageData.characterIndex % 4 * 3 + pattern) * cellWidth;
            const sourceY = isBig
            ? directionRow * cellHeight
            : (Math.floor(imageData.characterIndex / 4) * 4 +
            directionRow) * cellHeight;
            const context = canvas.getContext("2d");
            const scale = Math.min(
                canvas.width / frameWidth,
                canvas.height / frameHeight
            );
            const drawWidth = frameWidth * scale;
            const drawHeight = frameHeight * scale;

            context.imageSmoothingEnabled = false;
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(
                image,
                sourceX,
                sourceY,
                frameWidth,
                frameHeight,
                (canvas.width - drawWidth) / 2,
                              (canvas.height - drawHeight) / 2,
                              drawWidth,
                              drawHeight
            );
        });

        return container;
    }

    function drawGraphicPlaceholder(canvas, label) {
        const context = canvas.getContext("2d");
        context.fillStyle = "#202923";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = "#aebdb4";
        context.font = "10px monospace";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(label, canvas.width / 2, canvas.height / 2);
    }

    function initialize() {
        if (!window.$gameSelfSwitches ||
            !window.$gameSwitches ||
            !window.$gameVariables ||
            !window.$gameParty ||
            !window.DataManager ||
            !window.StorageManager ||
            !window.JsonEx ||
            !window.$dataMapInfos) {
            content.textContent =
            "Game data is not initialized. Run this script while playing.";
        return;
            }

            let slots = [];
            const selectorGrid = document.createElement("div");
            selectorGrid.style.cssText =
            "display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px";
            const selectors = [];

            ["First save", "Second save"].forEach(label => {
                const row = document.createElement("label");
                row.textContent = label;
                row.style.cssText =
                "display:block;color:#d8e8df;font-weight:bold";

                const select = document.createElement("select");
                select.style.cssText =
                "display:block;box-sizing:border-box;width:100%;margin-top:6px;padding:10px;background:#101613;color:#00ff90;border:1px solid #52675d;border-radius:5px;font:13px monospace";

                row.appendChild(select);
                selectorGrid.appendChild(row);
                selectors.push(select);
            });
            content.appendChild(selectorGrid);

            function refreshSaveSelectors(useDefaults) {
                const previousValues = selectors.map(select => select.value);
                slots = getSaveSlots();
                const options = [
                    { value: "current", label: "Current session" },
                    ...slots.map(slot => ({
                        value: String(slot.id),
                                          label: makeSaveOptionLabel(slot.id, slot.info)
                    }))
                ];

                selectors.forEach((select, index) => {
                    select.innerHTML = "";
                    options.forEach(option => {
                        const item = document.createElement("option");
                        item.value = option.value;
                        item.textContent = option.label;
                        select.appendChild(item);
                    });

                    const previousStillExists = options.some(option =>
                    option.value === previousValues[index]
                    );
                    if (!useDefaults && previousStillExists) {
                        select.value = previousValues[index];
                    } else {
                        select.value = "current";
                    }
                });

                if (useDefaults) {
                    const newest = slots.slice().sort((a, b) =>
                    (b.info.timestamp || 0) - (a.info.timestamp || 0)
                    )[0];
                    if (newest) selectors[0].value = String(newest.id);
                    selectors[1].value = "current";
                }
            }

            refreshSaveSelectors(true);

            const result = document.createElement("div");
            result.style.cssText = "margin-top:16px";
            const actions = document.createElement("div");
            actions.style.cssText =
            "display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;margin-top:16px";

            const refreshButton = makeButton("REFRESH SAVE LIST", () => {
                refreshSaveSelectors(false);
                result.textContent = slots.length
                ? "Save list refreshed."
                : "No save files found. You can still compare the current session.";
            });
            refreshButton.style.minWidth = "0";
            refreshButton.style.margin = "0";
            actions.appendChild(refreshButton);

            const compareButton = makeButton("COMPARE EVENT CHANGES", () => {
                runQuickCompare();
            });
            runQuickCompare = () => {
                refreshSaveSelectors(false);
                compareSelectedSaves(
                    selectors[0].value,
                    selectors[1].value,
                    result,
                    slots
                );
            };
            compareButton.style.minWidth = "0";
            compareButton.style.margin = "0";
            actions.appendChild(compareButton);
            content.appendChild(actions);
            content.appendChild(result);

            if (!slots.length) {
                result.textContent =
                "No save files found. You can still compare the current session.";
            }
    }

    try {
        initialize();
    } catch (error) {
        console.error("[MV Save Comparator] Initialization failed:", error);
        content.textContent = "Could not initialize: " + error.message;
    }
})();
