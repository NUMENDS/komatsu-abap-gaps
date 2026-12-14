sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"zmm/forecast/zui5forecastcomp/test/integration/pages/ForecastCompanyList.gen",
	"zmm/forecast/zui5forecastcomp/test/integration/pages/ForecastCompanyObjectPage.gen"
], function (JourneyRunner, ForecastCompanyListGenerated, ForecastCompanyObjectPageGenerated) {
    'use strict';

    const runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('zmm/forecast/zui5forecastcomp') + '/test/flp.html#app-preview',
        pages: {
			onTheForecastCompanyListGenerated: ForecastCompanyListGenerated,
			onTheForecastCompanyObjectPageGenerated: ForecastCompanyObjectPageGenerated
        },
        async: true
    });

    return runner;
});

