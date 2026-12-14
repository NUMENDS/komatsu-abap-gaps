sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"zmm/forecast/zui5forecastotype/test/integration/pages/ForecastOrderTypeList.gen",
	"zmm/forecast/zui5forecastotype/test/integration/pages/ForecastOrderTypeObjectPage.gen"
], function (JourneyRunner, ForecastOrderTypeListGenerated, ForecastOrderTypeObjectPageGenerated) {
    'use strict';

    const runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('zmm/forecast/zui5forecastotype') + '/test/flp.html#app-preview',
        pages: {
			onTheForecastOrderTypeListGenerated: ForecastOrderTypeListGenerated,
			onTheForecastOrderTypeObjectPageGenerated: ForecastOrderTypeObjectPageGenerated
        },
        async: true
    });

    return runner;
});

