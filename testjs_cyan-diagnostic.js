(() => {
    if (!window.$gameMap || !window.$dataMap) {
        console.error("[Cyan Diagnostic] Game map is not ready.");
        return;
    }

    const directions = [
        { name: "Down", value: 2 },
        { name: "Left", value: 4 },
        { name: "Right", value: 6 },
        { name: "Up", value: 8 }
    ];
    const offsets = [
        { x: 0, y: 1 },
        { x: -1, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: -1 }
    ];

    const rows = $gameMap.events().map(event => {
        const eventData = event.event();
        const pageOne = eventData && eventData.pages[0];
        const passableDirections = directions
            .filter(direction =>
                $gameMap.isPassable(event.x, event.y, direction.value)
            )
            .map(direction => direction.name);
        const nearbyPassable = offsets.some(offset => {
            const x = event.x + offset.x;
            const y = event.y + offset.y;
            return directions.some(direction =>
                $gameMap.isPassable(x, y, direction.value)
            );
        });
        const passableForHighlight =
            passableDirections.length > 0 || nearbyPassable;
        const hasGraphic = event.tileId() > 0 ||
            !!event.characterName();
        const reasons = [];

        if (event._pageIndex !== 0) {
            reasons.push(
                event._pageIndex < 0
                    ? "No active page"
                    : "Active page is " + (event._pageIndex + 1) + ", not page 1"
            );
        }
        if (event._trigger !== 0 && event._trigger !== 1) {
            reasons.push(
                "Trigger is neither Action Button nor Player Touch (" +
                event._trigger + ")"
            );
        }
        if (event._priorityType !== 0 && event._priorityType !== 1) {
            reasons.push(
                "Priority is not Below or Same as Characters (" +
                event._priorityType + ")"
            );
        }
        if (event.isTransparent()) reasons.push("Event is transparent");
        if (!hasGraphic) reasons.push("No tile or character graphic assigned");
        if (!passableForHighlight) {
            reasons.push(
                "Event tile and adjacent tiles are impassable in all directions"
            );
        }

        return {
            ID: event.eventId(),
            Name: event.event() && event.event().name,
            HighlightedByCyan: reasons.length === 0,
            ActivePage: event._pageIndex < 0 ? "None" : event._pageIndex + 1,
            Page1Conditions: pageOne && pageOne.conditions
                ? Object.keys(pageOne.conditions).filter(key =>
                    /Valid$/.test(key) && pageOne.conditions[key]
                ).join(", ") || "None"
                : "No active page",
            Trigger: event._trigger,
            Priority: event._priorityType,
            Erased: !!event._erased,
            Transparent: event.isTransparent(),
            Character: event.characterName() || "",
            TileID: event.tileId(),
            PassableForCyan: passableForHighlight,
            PassableDirections: passableDirections.join(", ") || "None",
            WhyNotHighlighted: reasons.join("; ") || "-"
        };
    });

    console.log(
        "[Cyan Diagnostic] Map " + $gameMap.mapId() +
        " — " + rows.length + " events. An Action Button or Player Touch " +
        "page-1 event may have " +
        "page conditions; if page 1 is active now, those conditions are met."
    );

    if (console.table) {
        console.table(rows);
    } else {
        console.log(rows);
    }

    window.MVCyanDiagnostic = rows;
})();
