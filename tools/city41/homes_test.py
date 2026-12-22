"""Offline constraints for the address join. No network or game files required."""
import unittest
from collections import Counter

from homes_match import assess, cadastre, cross_check, key, matched_passport, municipal_key


class HousingSurvey(unittest.TestCase):
    def setUp(self):
        self.row = dict(cadastral_number='12:05:0702001:111', building_year='1972',
                        comissioning_year='1973', flats='20', total_area='1215', plan_series='')
        self.document = dict(cadastre='12:5:702001:111', year=1972, area=1218, floors=2,
                             porches=2, walls='Кирпич', flats=20)
        self.cadastres = Counter({cadastre(self.row['cadastral_number']):1})
        self.snapshot = ['Примерная улица, 4',3,9.9,None,None,None,[],2,2,0,0]

    def test_address_spelling_and_house_letters(self):
        self.assertEqual(key('ул. Я. Эшпая','20 А'),key('улица Якова Эшпая','20а'))
        self.assertNotEqual(key('б-р Ураева','4'),key('бульвар Ураева','4А'))
        self.assertEqual(municipal_key('Сернурский тр., д.11а'),
                         municipal_key('г. Йошкар-Ола, Сернурский тракт, 11А'))

    def test_identity_checks_precede_the_structural_match(self):
        check=lambda m: matched_passport(self.row,{**self.document,**m},self.cadastres)
        self.assertEqual(check({}),'cadastre')
        self.assertEqual(check(dict(cadastre='')),'structure')
        self.assertEqual(check(dict(cadastre='12:05:0702001:222')),'cadastre mismatch')
        self.assertEqual(check(dict(year=1980)),'year mismatch')
        self.assertEqual(check(dict(flats=5)),'flat count mismatch')
        self.cadastres.update(list(self.cadastres))
        self.assertEqual(check({}),'ambiguous cadastre')

    def test_secondary_check_requires_both_area_and_year(self):
        for bad in [dict(year=1973),dict(area=650),dict(floors=None)]:
            self.assertIsNone(cross_check(self.row,{'house':{**self.document,**bad}}))
        self.assertIs(cross_check(self.row,{'house':self.document}),self.document)

    def test_preserve_measured_or_manually_corrected_height(self):
        for tags,previous in [({'height':'9.9'},False),({'building:levels':'3'},False),({},True)]:
            result,notes=assess(self.snapshot,tags,604,self.row,[self.document],previous)
            self.assertEqual(result[2],3)
            self.assertIn('protected height',notes)
        result,_=assess(self.snapshot,{},604,self.row,[self.document],False)
        self.assertEqual(result[2],2)

    def test_conflicting_fields_do_not_overwrite_existing_values(self):
        contradictory={**self.document,'walls':'панельный','porches':3}
        result,notes=assess(self.snapshot,{},604,self.row,[self.document,contradictory],False)
        self.assertEqual(result[3:5],[None,None])
        self.assertIn('stair conflict',notes)
        self.assertIn('material conflict',notes)


if __name__=='__main__':
    unittest.main()
